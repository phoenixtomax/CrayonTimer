import sys
import os
try:
    from PIL import Image
except ImportError:
    import subprocess
    print("Installing Pillow...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image

def process_sprite(path, out_prefix, frames_x, frames_y, dest_dir):
    img = Image.open(path).convert("RGBA")
    
    # Make near-white transparent
    data = img.getdata()
    new_data = []
    # threshold for white
    for item in data:
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            new_data.append((255, 255, 255, 0))
        else:
            # slightly blend or keep
            new_data.append(item)
    img.putdata(new_data)
    
    w, h = img.size
    frame_w = w // frames_x
    frame_h = h // frames_y
    
    count = 1
    for row in range(frames_y):
        for col in range(frames_x):
            box = (col * frame_w, row * frame_h, (col + 1) * frame_w, (row + 1) * frame_h)
            frame = img.crop(box)
            # Find bounding box of non-transparent to tightly crop? No, better keep relative size 
            # for smooth animation.
            frame.save(os.path.join(dest_dir, f"{out_prefix}_{count}.png"))
            count += 1
            
if __name__ == "__main__":
    dest = "/Users/skipper/MyProject/AIAutoProject/CrayonTimer/assets"
    os.makedirs(dest, exist_ok=True)
    
    base_dir = "/Users/skipper/.gemini/antigravity/brain/d0530e8b-2db0-4690-8d23-d284a01be95c"
    
    idle = os.path.join(base_dir, "kitten_idle_sprites_1776133680642.png")
    process_sprite(idle, "kitten_idle", 3, 1, dest)
    
    running = os.path.join(base_dir, "kitten_running_sprites_1776133707731.png")
    process_sprite(running, "kitten_running", 2, 2, dest)
    
    victory = os.path.join(base_dir, "kitten_victory_sprites_1776133728878.png")
    process_sprite(victory, "kitten_victory", 3, 1, dest)
    print("Done")
