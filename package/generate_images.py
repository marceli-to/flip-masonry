#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import random
import os

output_dir = "/Users/marceli.to/Desktop/masonry/img"
os.makedirs(output_dir, exist_ok=True)

# Store dimensions for HTML generation
dimensions = []

for i in range(1, 81):
    # Random height between 600 and 1500 (scaled for 1200px width)
    width = 1200
    height = random.randint(600, 1500)

    # Generate random background color (vibrant colors)
    bg_color = (
        random.randint(50, 220),
        random.randint(50, 220),
        random.randint(50, 220)
    )

    # Create image with background color
    img = Image.new('RGB', (width, height), bg_color)
    draw = ImageDraw.Draw(img)

    # Calculate contrasting text color
    brightness = (bg_color[0] * 299 + bg_color[1] * 587 + bg_color[2] * 114) / 1000
    text_color = (255, 255, 255) if brightness < 128 else (30, 30, 30)

    # Draw the number
    text = str(i)

    # Try to use a large font size (scaled for larger images)
    font_size = 200
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except:
        try:
            font = ImageFont.truetype("/System/Library/Fonts/SFNSDisplay.ttf", font_size)
        except:
            font = ImageFont.load_default()

    # Get text bounding box for centering
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    x = (width - text_width) // 2
    y = (height - text_height) // 2

    draw.text((x, y), text, fill=text_color, font=font)

    # Save the image
    filename = f"image_{i}.png"
    img.save(os.path.join(output_dir, filename))
    dimensions.append((i, width, height))
    print(f"Created {filename} ({width}x{height})")

# Write dimensions to a file for reference
with open(os.path.join(output_dir, "dimensions.txt"), "w") as f:
    for num, w, h in dimensions:
        f.write(f"{num},{w},{h}\n")

print(f"\nGenerated {len(dimensions)} images in {output_dir}")
