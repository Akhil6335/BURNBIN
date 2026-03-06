import base64

with open('C:/Users/DELL/.gemini/antigravity/brain/66b0f72a-74cd-4a53-8d36-7eb6fb951e7e/burnbin_logo_1772809533221.png', 'rb') as f:
    img = f.read()

b64 = base64.b64encode(img).decode('utf-8')

with open('src/lib/burnbinLogoBase64.ts', 'w') as f:
    f.write(f'export const burnbinLogoBase64 = "data:image/png;base64,{b64}";\n')
