import os

OUT_DIR = "frontend/public/images/products"
BANNER_DIR = "frontend/public/images/banners"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(BANNER_DIR, exist_ok=True)

def generate_laptop_svg(brand, model_name, screen_gradient, accent_color, badge, filename):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f3f4f6"/>
    </radialGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000000" flood-opacity="0.14"/>
    </filter>
    <filter id="screenGlow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="{accent_color}" flood-opacity="0.25"/>
    </filter>
    {screen_gradient}
  </defs>

  <!-- Background -->
  <rect width="600" height="450" fill="url(#bgGrad)"/>

  <!-- Brand watermark subtle -->
  <text x="30" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="28" font-weight="900" fill="#e5e7eb" letter-spacing="2">{brand.upper()}</text>
  
  <!-- Badge -->
  <g transform="translate(440, 30)">
    <rect width="130" height="26" rx="4" fill="{accent_color}" opacity="0.1"/>
    <rect width="130" height="26" rx="4" fill="none" stroke="{accent_color}" stroke-width="1" opacity="0.4"/>
    <text x="65" y="17" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="{accent_color}" text-anchor="middle">{badge}</text>
  </g>

  <!-- Ground contact shadow -->
  <ellipse cx="300" cy="392" rx="220" ry="14" fill="#000000" opacity="0.18" filter="url(#shadow)"/>
  <ellipse cx="300" cy="390" rx="170" ry="7" fill="#000000" opacity="0.25"/>

  <!-- === LAPTOP BODY === -->
  <!-- 1. Display Lid (Top) -->
  <g filter="url(#screenGlow)">
    <!-- Lid Outer Shell -->
    <rect x="110" y="65" width="380" height="245" rx="10" fill="#1e2229" stroke="#374151" stroke-width="2"/>
    
    <!-- Screen Bezel -->
    <rect x="118" y="73" width="364" height="228" rx="4" fill="#0b0f17"/>
    
    <!-- Webcam & Mic -->
    <circle cx="300" cy="79" r="2.5" fill="#1f2937"/>
    <circle cx="300" cy="79" r="1.2" fill="#38bdf8"/>
    <circle cx="310" cy="79" r="1" fill="#1f2937"/>

    <!-- Display Area -->
    <rect x="124" y="86" width="352" height="204" rx="2" fill="url(#screenDisplay)"/>
    
    <!-- Screen Glass Sheen -->
    <path d="M 124 86 L 360 86 L 240 290 L 124 290 Z" fill="#ffffff" opacity="0.04"/>

    <!-- Brand Logo on bottom bezel -->
    <text x="300" y="297" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="9" font-weight="800" fill="#9ca3af" text-anchor="middle" letter-spacing="1.5">{brand.upper()}</text>
  </g>

  <!-- 2. Hinge -->
  <rect x="230" y="306" width="140" height="7" rx="2" fill="#374151"/>
  <rect x="240" y="307" width="120" height="4" rx="1" fill="#1f2937"/>

  <!-- 3. Base / Chassis (Perspective Bottom) -->
  <g filter="url(#shadow)">
    <!-- Chassis Main Deck -->
    <path d="M 70 375 L 115 310 L 485 310 L 530 375 C 532 380, 526 384, 515 384 L 85 384 C 74 384, 68 380, 70 375 Z" fill="#1f242d" stroke="#374151" stroke-width="1.5"/>
    
    <!-- Front Lip Chamfer -->
    <path d="M 70 375 L 85 384 L 515 384 L 530 375 L 530 377 L 515 386 L 85 386 L 70 377 Z" fill="#111827"/>
    
    <!-- Keyboard Well -->
    <polygon points="135,316 465,316 480,358 120,358" fill="#111317" stroke="#1f242d" stroke-width="1"/>

    <!-- Simulated Keys Rows -->
    <g fill="#1f242d" stroke="#2d333f" stroke-width="0.8">
      <!-- Function Keys row -->
      <line x1="140" y1="322" x2="460" y2="322" stroke="{accent_color}" stroke-width="1" opacity="0.5"/>
      <!-- Key blocks -->
      <rect x="145" y="324" width="310" height="5" rx="1"/>
      <rect x="140" y="331" width="320" height="6" rx="1"/>
      <rect x="135" y="339" width="330" height="6" rx="1"/>
      <rect x="130" y="347" width="340" height="7" rx="1"/>
      <!-- Spacebar row -->
      <rect x="220" y="354" width="160" height="3" rx="1" fill="#374151"/>
    </g>

    <!-- Touchpad -->
    <rect x="250" y="362" width="100" height="18" rx="2" fill="#171a21" stroke="#374151" stroke-width="1"/>
    <!-- Touchpad clicker line -->
    <line x1="300" y1="374" x2="300" y2="380" stroke="#2d333f" stroke-width="1"/>
    
    <!-- Palmrest Model Subtitle -->
    <text x="100" y="375" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="8" font-weight="600" fill="#6b7280">{model_name}</text>
  </g>
</svg>'''
    filepath = os.path.join(OUT_DIR, filename)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"Created: {filepath}")

# 1. Dell 15 (Windows 11 Blue Bloom)
dell_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0078d4"/>
      <stop offset="40%" stop-color="#106ebe"/>
      <stop offset="70%" stop-color="#002050"/>
      <stop offset="100%" stop-color="#001030"/>
    </linearGradient>'''
generate_laptop_svg("Dell", "Dell 15 DC15250", dell_grad, "#0284c7", "Intel Core i5", "dell-15.svg")

# 2. HP 15 (Clean Ultra Cyan & Teal)
hp_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0d9488"/>
      <stop offset="50%" stop-color="#0f766e"/>
      <stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>'''
generate_laptop_svg("HP", "HP 15-FD2050WM", hp_grad, "#0d9488", "Core Ultra 5", "hp-15.svg")

# 3. Lenovo IdeaPad Slim 3 (Modern Purple Silver)
lenovo_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="50%" stop-color="#4f46e5"/>
      <stop offset="100%" stop-color="#312e81"/>
    </linearGradient>'''
generate_laptop_svg("Lenovo", "IdeaPad Slim 3 16\"", lenovo_grad, "#6366f1", "WUXGA 16 inch", "lenovo-ideapad.svg")

# 4. Lenovo LOQ 15 Gaming (Aggressive Gaming Orange & Black)
loq_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f97316"/>
      <stop offset="35%" stop-color="#ea580c"/>
      <stop offset="70%" stop-color="#7c2d12"/>
      <stop offset="100%" stop-color="#1c1917"/>
    </linearGradient>'''
generate_laptop_svg("Lenovo LOQ", "LOQ 15IRH11E", loq_grad, "#ea580c", "RTX 3050 | 144Hz", "lenovo-loq.svg")

# 5. MSI Modern 15 (Sophisticated Rose Gold/Dark Gray)
msi_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e11d48"/>
      <stop offset="45%" stop-color="#881337"/>
      <stop offset="85%" stop-color="#1f242d"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>'''
generate_laptop_svg("MSI", "MSI Modern 15", msi_grad, "#e11d48", "Core 5 120U", "msi-modern.svg")

# 6. Asus Vivobook 15 OLED (Vibrant Color Spectrum OLED)
asus_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06b6d4"/>
      <stop offset="30%" stop-color="#8b5cf6"/>
      <stop offset="70%" stop-color="#ec4899"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>'''
generate_laptop_svg("Asus", "Vivobook 15 OLED", asus_grad, "#8b5cf6", "OLED 100% DCI-P3", "asus-vivobook.svg")

# 7. Acer Nitro V 15 (Nitro Neon Red/Cyan Gaming)
acer_grad = '''<linearGradient id="screenDisplay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="40%" stop-color="#991b1b"/>
      <stop offset="80%" stop-color="#090d16"/>
      <stop offset="100%" stop-color="#06b6d4"/>
    </linearGradient>'''
generate_laptop_svg("Acer Nitro", "Nitro V 15 ANV15", acer_grad, "#dc2626", "RTX 4050 6GB", "acer-nitro.svg")

# 8. PC88 S88 Desktop Case
pc_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#f8fafc"/>
  <ellipse cx="300" cy="400" rx="160" ry="12" fill="#000000" opacity="0.15"/>
  <g transform="translate(190, 60)">
    <!-- Tower Body -->
    <rect x="0" y="0" width="220" height="330" rx="6" fill="#111827" stroke="#374151" stroke-width="2"/>
    <!-- Glass Panel -->
    <rect x="15" y="15" width="190" height="270" rx="4" fill="#0f172a" opacity="0.9"/>
    <!-- RGB Fans -->
    <circle cx="110" cy="80" r="45" fill="none" stroke="#06b6d4" stroke-width="4" opacity="0.8"/>
    <circle cx="110" cy="80" r="20" fill="#0284c7"/>
    <circle cx="110" cy="180" r="45" fill="none" stroke="#ec4899" stroke-width="4" opacity="0.8"/>
    <circle cx="110" cy="180" r="20" fill="#be185d"/>
    <!-- Motherboard / GPU accent -->
    <rect x="40" y="240" width="140" height="15" rx="2" fill="#22c55e" opacity="0.7"/>
    <!-- S88 Logo -->
    <text x="110" y="315" font-family="sans-serif" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle" letter-spacing="3">PC88 GAMING</text>
  </g>
</svg>'''
with open(os.path.join(OUT_DIR, "pc88.svg"), "w", encoding="utf-8") as f:
    f.write(pc_svg)

# 9. Mouse S88 Office M1
mouse_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#f8fafc"/>
  <ellipse cx="300" cy="380" rx="120" ry="10" fill="#000000" opacity="0.15"/>
  <g transform="translate(225, 90)">
    <!-- Mouse Ergonomic Body -->
    <path d="M 75 10 C 130 10, 150 70, 150 160 C 150 240, 125 270, 75 270 C 25 270, 0 240, 0 160 C 0 70, 20 10, 75 10 Z" fill="#1f2937" stroke="#374151" stroke-width="2"/>
    <!-- Left / Right Split -->
    <line x1="75" y1="10" x2="75" y2="105" stroke="#111827" stroke-width="2.5"/>
    <!-- Scroll Wheel -->
    <rect x="68" y="45" width="14" height="34" rx="7" fill="#dc2626" stroke="#991b1b" stroke-width="1.5"/>
    <!-- S88 Branding -->
    <text x="75" y="220" font-family="sans-serif" font-size="12" font-weight="800" fill="#9ca3af" text-anchor="middle" letter-spacing="2">S88 M1</text>
  </g>
</svg>'''
with open(os.path.join(OUT_DIR, "chuot-s88.svg"), "w", encoding="utf-8") as f:
    f.write(mouse_svg)

# 10. Accessories Honeywell / Headphone
acc_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#f8fafc"/>
  <ellipse cx="300" cy="390" rx="140" ry="12" fill="#000000" opacity="0.14"/>
  <g transform="translate(180, 80)">
    <!-- Headband -->
    <path d="M 30 150 A 90 90 0 0 1 210 150" fill="none" stroke="#1f2937" stroke-width="22" stroke-linecap="round"/>
    <path d="M 30 150 A 90 90 0 0 1 210 150" fill="none" stroke="#374151" stroke-width="8" stroke-linecap="round"/>
    <!-- Left Ear Cup -->
    <rect x="5" y="140" width="50" height="85" rx="20" fill="#111827" stroke="#4b5563" stroke-width="2"/>
    <circle cx="30" cy="182" r="14" fill="#ef4444"/>
    <!-- Right Ear Cup -->
    <rect x="185" y="140" width="50" height="85" rx="20" fill="#111827" stroke="#4b5563" stroke-width="2"/>
    <circle cx="210" cy="182" r="14" fill="#ef4444"/>
    <text x="120" y="270" font-family="sans-serif" font-size="13" font-weight="800" fill="#4b5563" text-anchor="middle" letter-spacing="1">HONEYWELL MOXIE</text>
  </g>
</svg>'''
with open(os.path.join(OUT_DIR, "honeywell-moxie.svg"), "w", encoding="utf-8") as f:
    f.write(acc_svg)

# 11. Camera Ezviz C6N
cam_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
  <rect width="600" height="450" fill="#f8fafc"/>
  <ellipse cx="300" cy="390" rx="110" ry="10" fill="#000000" opacity="0.15"/>
  <g transform="translate(220, 90)">
    <!-- Camera Stand Base -->
    <path d="M 30 240 C 30 210, 130 210, 130 240 L 140 270 C 140 280, 20 280, 20 270 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2"/>
    <!-- Camera Ball Head -->
    <circle cx="80" cy="120" r="75" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <!-- Black Eye Dome -->
    <circle cx="80" cy="115" r="48" fill="#0f172a"/>
    <!-- Optical Lens -->
    <circle cx="80" cy="115" r="22" fill="#1e293b" stroke="#0284c7" stroke-width="3"/>
    <circle cx="75" cy="110" r="6" fill="#38bdf8"/>
    <!-- IR Status LED -->
    <circle cx="80" cy="78" r="3" fill="#22c55e"/>
    <text x="80" y="262" font-family="sans-serif" font-size="11" font-weight="800" fill="#0284c7" text-anchor="middle">EZVIZ 2K</text>
  </g>
</svg>'''
with open(os.path.join(OUT_DIR, "camera-ezviz.svg"), "w", encoding="utf-8") as f:
    f.write(cam_svg)

# 12. Main Hero Banner
hero_banner = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 340" width="100%" height="100%">
  <defs>
    <linearGradient id="heroBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="60%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="redAccent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#ef4444"/>
    </linearGradient>
  </defs>

  <rect width="880" height="340" rx="8" fill="url(#heroBg)"/>

  <!-- Subtle grid lines pattern -->
  <g stroke="#27272a" stroke-width="1" opacity="0.4">
    <line x1="0" y1="85" x2="880" y2="85"/>
    <line x1="0" y1="170" x2="880" y2="170"/>
    <line x1="0" y1="255" x2="880" y2="255"/>
    <line x1="220" y1="0" x2="220" y2="340"/>
    <line x1="440" y1="0" x2="440" y2="340"/>
    <line x1="660" y1="0" x2="660" y2="340"/>
  </g>

  <!-- Left Content -->
  <g transform="translate(48, 55)">
    <!-- Small Tag -->
    <rect width="180" height="24" rx="4" fill="#dc2626" opacity="0.2"/>
    <text x="10" y="16" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#f87171" letter-spacing="1">CHƯƠNG TRÌNH ĐẶC QUYỀN</text>

    <!-- Big Headline -->
    <text x="0" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="900" fill="#ffffff" letter-spacing="-1">BACK TO SCHOOL</text>
    
    <!-- Subtitle -->
    <text x="0" y="106" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="600" fill="#d4d4d8">Laptop rẻ hơn thị trường tới <tspan fill="#ef4444" font-weight="800">10 TRIỆU ĐỒNG</tspan></text>
    
    <!-- Value props -->
    <text x="0" y="142" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500" fill="#a1a1aa">• Tặng balo chống sốc + chuột không dây cao cấp</text>
    <text x="0" y="166" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500" fill="#a1a1aa">• Bảo hành đổi mới 15 ngày + vệ sinh máy trọn đời</text>

    <!-- CTA Button -->
    <g transform="translate(0, 195)">
      <rect width="180" height="42" rx="6" fill="url(#redAccent)"/>
      <text x="90" y="26" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="0.5">KHÁM PHÁ NGAY →</text>
    </g>
  </g>

  <!-- Right Graphic: Silhouette of high-end Laptop -->
  <g transform="translate(480, 50)">
    <!-- Glow -->
    <circle cx="200" cy="120" r="130" fill="#dc2626" opacity="0.15" filter="blur(40px)"/>
    <!-- Laptop screen -->
    <rect x="40" y="20" width="280" height="175" rx="6" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <rect x="48" y="26" width="264" height="155" rx="3" fill="#09090b"/>
    <path d="M 48 26 L 220 26 L 140 181 L 48 181 Z" fill="#ef4444" opacity="0.3"/>
    <text x="180" y="105" font-family="sans-serif" font-size="20" font-weight="900" fill="#ffffff" text-anchor="middle" letter-spacing="3">LAPTOP88</text>
    <text x="180" y="125" font-family="sans-serif" font-size="10" font-weight="600" fill="#ef4444" text-anchor="middle" letter-spacing="1">CHẤT LƯỢNG HÀNG ĐẦU</text>
    <!-- Base -->
    <polygon points="10,215 50,195 310,195 350,215" fill="#27272a" stroke="#3f3f46" stroke-width="1.5"/>
  </g>
</svg>'''
with open(os.path.join(BANNER_DIR, "hero-banner.svg"), "w", encoding="utf-8") as f:
    f.write(hero_banner)

print("All images generated successfully!")
