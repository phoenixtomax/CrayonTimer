import sys
import os

try:
    from PIL import Image
except ImportError:
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image

def process_and_slice(path, out_prefix, dest_dir, expected_frames=10):
    img = Image.open(path).convert("RGBA")
    w, h = img.size
    
    data = img.getdata()
    new_data = []
    for item in data:
        if item[0] > 235 and item[1] > 235 and item[2] > 235:
            new_data.append((0, 0, 0, 0))
        else:
            new_data.append(item)
    img.putdata(new_data)
    pixels = img.load()
    
    # 1. Split into horizontal bands
    row_has_data = [False] * h
    for y in range(h):
        for x in range(w):
            if pixels[x, y][3] > 0:
                row_has_data[y] = True
                break
                
    bands = []
    start_y = -1
    for y in range(h):
        if row_has_data[y] and start_y == -1:
            start_y = y
        elif not row_has_data[y] and start_y != -1:
            bands.append((start_y, y))
            start_y = -1
    if start_y != -1:
        bands.append((start_y, h))
        
    valid_bands = [b for b in bands if (b[1] - b[0]) > 20]
    
    # 2. For each band, split into chunks by columns
    chunks = []
    for (by1, by2) in valid_bands:
        col_has_data = [False] * w
        for x in range(w):
            for y in range(by1, by2):
                if pixels[x, y][3] > 0:
                    col_has_data[x] = True
                    break
        
        start_x = -1
        for x in range(w):
            if col_has_data[x] and start_x == -1:
                start_x = x
            elif not col_has_data[x] and start_x != -1:
                chunks.append((start_x, by1, x, by2))
                start_x = -1
        if start_x != -1:
            chunks.append((start_x, by1, w, by2))
            
    valid_chunks = [ch for ch in chunks if (ch[2]-ch[0]) > 20 and (ch[3]-ch[1]) > 20]
    
    if len(valid_chunks) < expected_frames:
        print(f"FAILED: {out_prefix} found {len(valid_chunks)} distinct frames, expected at least {expected_frames}.")
        return False
        
    print(f"Found {len(valid_chunks)} perfectly separated frames. Selecting exactly {expected_frames}.")
    valid_chunks = valid_chunks[:expected_frames]
        
    # Process alignments
    canvas_size = (500, 500)
    for i, (cx1, cy1, cx2, cy2) in enumerate(valid_chunks):
        min_y, max_y = cy2, cy1
        min_x, max_x = cx2, cx1
        for x in range(cx1, cx2):
            for y in range(cy1, cy2):
                if pixels[x, y][3] > 0:
                    if y < min_y: min_y = y
                    if y > max_y: max_y = y
                    if x < min_x: min_x = x
                    if x > max_x: max_x = x
                    
        if min_y > max_y or min_x > max_x: continue
        
        box = (min_x, min_y, max_x + 1, max_y + 1)
        cropped = img.crop(box)
        cw, ch = cropped.size
        
        canvas = Image.new("RGBA", canvas_size, (0, 0, 0, 0))
        floor_y = 450
        pos_x = (canvas_size[0] // 2) - (cw // 2)
        pos_y = floor_y - ch
        # Fallback if too large
        if pos_y < 0: pos_y = 0
        if pos_x < 0: pos_x = 0
        
        canvas.paste(cropped, (pos_x, pos_y), cropped)
        canvas.save(os.path.join(dest_dir, f"{out_prefix}_{i+1}.png"))
        
    print(f"SUCCESS: {out_prefix} perfectly processed {expected_frames} aligned frames.")
    return True

if __name__ == "__main__":
    import sys
    dest = "/Users/skipper/MyProject/AIAutoProject/CrayonTimer/assets"
    os.makedirs(dest, exist_ok=True)
    base_dir = "/Users/skipper/.gemini/antigravity/brain/d0530e8b-2db0-4690-8d23-d284a01be95c"
    
    process_and_slice(os.path.join(base_dir, "kitten_idle_v10_1776593558226.png"), "kitten_idle", dest)
    process_and_slice(os.path.join(base_dir, "kitten_running_v8_1776582731527.png"), "kitten_running", dest)
    process_and_slice(os.path.join(base_dir, "kitten_victory_v8_1776582753730.png"), "kitten_victory", dest)
    process_and_slice(os.path.join(base_dir, "kitten_napping_v9_1776582832934.png"), "kitten_napping", dest)
