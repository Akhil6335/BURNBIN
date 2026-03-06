from PIL import Image
import base64
import io

img_path = 'C:/Users/DELL/.gemini/antigravity/brain/66b0f72a-74cd-4a53-8d36-7eb6fb951e7e/burnbin_logo_1772809533221.png'
# Open image
img = Image.open(img_path).convert("RGBA")
data = img.getdata()

new_data = []
for item in data:
    r, g, b, a = item
    # Since it's neon, the neon colors are bright, but the background is black.
    lum = 0.33 * r + 0.5 * g + 0.16 * b
    
    if lum < 20: # Make pure black entirely transparent
        new_data.append((r, g, b, 0))
    elif lum < 100:
        # Smooth alpha transition
        alpha = int(((lum - 20) / 80) * 255)
        new_data.append((r, g, b, alpha))
    else:
        new_data.append((r, g, b, 255))

img.putdata(new_data)
buffered = io.BytesIO()
img.save(buffered, format="PNG")
img_bytes = buffered.getvalue()

b64 = base64.b64encode(img_bytes).decode('utf-8')

with open('src/lib/burnbinLogoBase64.ts', 'w') as f:
    f.write(f'export const burnbinLogoBase64 = "data:image/png;base64,{b64}";\n')

print("Success")
