import os
from PIL import Image

def align_images(image_paths, output_paths, canvas_size=(500, 500), anchor='bottom-center'):
    max_w, max_h = 0, 0
    bboxes = []
    images = []

    for p in image_paths:
        img = Image.open(p).convert("RGBA")
        images.append(img)
        bbox = img.getbbox()
        if bbox:
            bboxes.append(bbox)
            w = bbox[2] - bbox[0]
            h = bbox[3] - bbox[1]
            max_w = max(max_w, w)
            max_h = max(max_h, h)
        else:
            bboxes.append(None)

    for i, img in enumerate(images):
        if bboxes[i] is None:
            continue
        
        # New transparent canvas
        canvas = Image.new("RGBA", canvas_size, (0, 0, 0, 0))
        
        # Crop to tight bounding box
        cropped = img.crop(bboxes[i])
        cw, ch = cropped.size
        
        # Determine placement
        if anchor == 'bottom-center':
            # Place at horizontal center, near the bottom but allowing some padding
            # We want all images to touch the same floor line. 
            # Floor = canvas_size[1] - 50
            floor_y = canvas_size[1] - 20
            
            # The top of the image will be floor_y - ch
            # The left of the image will be (canvas_size[0] // 2) - (cw // 2)
            pos_x = (canvas_size[0] // 2) - (cw // 2)
            pos_y = floor_y - ch
            
            canvas.paste(cropped, (pos_x, pos_y), cropped)
            canvas.save(output_paths[i])

if __name__ == "__main__":
    assets_dir = "/Users/skipper/MyProject/AIAutoProject/CrayonTimer/assets"
    
    # Groups
    groups = {
        "idle": ["kitten_idle_1.png", "kitten_idle_2.png", "kitten_idle_3.png"],
        "running": ["kitten_running_1.png", "kitten_running_2.png", "kitten_running_3.png", "kitten_running_4.png"],
        "victory": ["kitten_victory_1.png", "kitten_victory_2.png", "kitten_victory_3.png"]
    }

    for key, files in groups.items():
        paths = [os.path.join(assets_dir, f) for f in files]
        # overwrite with aligned versions
        align_images(paths, paths)
    print("Alignment complete.")
