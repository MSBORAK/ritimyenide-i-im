#!/bin/bash

# iPad Pro 11" App Store Connect screenshot resize script
# Target size: 1668 x 2388 pixels

SOURCE_DIR="/Users/mervesudeborak/Desktop"
OUTPUT_DIR="/Users/mervesudeborak/Desktop/App Store Screenshots/iPad"
TARGET_WIDTH=1668
TARGET_HEIGHT=2388

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Find iPad Air 11-inch screenshots
find "$SOURCE_DIR" -maxdepth 1 -name "Simulator Screenshot - iPad Air 11-inch*.png" -type f | while read -r screenshot; do
    filename=$(basename "$screenshot")
    counter=$(date +%s%N | cut -b1-13)
    output_name="ipad_screenshot_${counter}_1668x2388.png"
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

echo "✅ Tüm iPad screenshot'ları hazır!"
echo "📁 Konum: $OUTPUT_DIR"
ls -lh "$OUTPUT_DIR"/*.png 2>/dev/null | wc -l | xargs echo "Toplam dosya sayısı:"


