#!/bin/bash

# iPhone 6.5" App Store Connect screenshot resize script
# Target size: 1242 x 2688 pixels

SOURCE_DIR="/Users/mervesudeborak/Desktop"
OUTPUT_DIR="/Users/mervesudeborak/Desktop/App Store Screenshots"
TARGET_WIDTH=1242
TARGET_HEIGHT=2688

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Find today's iPhone 16 Pro screenshots
find "$SOURCE_DIR" -maxdepth 1 -name "Simulator Screenshot - iPhone 16 Pro - 2025-12-09*.png" -type f | while read -r screenshot; do
    filename=$(basename "$screenshot")
    counter=$(date +%s%N | cut -b1-13)
    output_name="screenshot_${counter}_1242x2688.png"
    output_path="$OUTPUT_DIR/$output_name"
    
    echo "🔄 İşleniyor: $filename"
    
    # Resize directly to target dimensions using sips
    sips -z $TARGET_HEIGHT $TARGET_WIDTH "$screenshot" --out "$output_path" 2>/dev/null
    
    if [ -f "$output_path" ]; then
        # Verify final size
        final_size=$(sips -g pixelWidth -g pixelHeight "$output_path" 2>/dev/null | grep -E "pixelWidth|pixelHeight" | awk '{print $2}')
        final_width=$(echo "$final_size" | head -1)
        final_height=$(echo "$final_size" | tail -1)
        
        echo "   ✅ Yeni boyut: ${final_width}x${final_height} → $output_name"
    else
        echo "   ❌ Hata: Resize başarısız"
    fi
    echo ""
done

echo "✅ Tüm screenshot'lar hazır!"
echo "📁 Konum: $OUTPUT_DIR"
ls -lh "$OUTPUT_DIR"/*.png 2>/dev/null | wc -l | xargs echo "Toplam dosya sayısı:"


