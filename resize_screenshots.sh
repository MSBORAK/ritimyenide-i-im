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
SCREENSHOTS=$(find "$SOURCE_DIR" -maxdepth 1 -name "Simulator Screenshot - iPhone 16 Pro - 2025-12-09*.png" -type f | sort)

if [ -z "$SCREENSHOTS" ]; then
    echo "❌ Bugünkü screenshot'lar bulunamadı!"
    exit 1
fi

echo "📸 Bulunan screenshot'lar:"
echo "$SCREENSHOTS"
echo ""

counter=1
for screenshot in $SCREENSHOTS; do
    filename=$(basename "$screenshot")
    output_name="screenshot_${counter}_1242x2688.png"
    output_path="$OUTPUT_DIR/$output_name"
    
    echo "🔄 İşleniyor: $filename"
    
    # Get current dimensions
    current_size=$(sips -g pixelWidth -g pixelHeight "$screenshot" 2>/dev/null | grep -E "pixelWidth|pixelHeight" | awk '{print $2}')
    current_width=$(echo "$current_size" | head -1)
    current_height=$(echo "$current_size" | tail -1)
    
    echo "   Mevcut boyut: ${current_width}x${current_height}"
    
    # Calculate aspect ratio
    aspect_ratio=$(echo "scale=4; $current_width / $current_height" | bc)
    target_aspect=$(echo "scale=4; $TARGET_WIDTH / $TARGET_HEIGHT" | bc)
    
    # Resize to target width first (maintain aspect ratio)
    temp_file="$OUTPUT_DIR/temp_${counter}.png"
    sips -z $TARGET_HEIGHT $TARGET_WIDTH "$screenshot" --out "$temp_file" 2>/dev/null
    
    # If that doesn't work, try resizing to width first
    if [ ! -f "$temp_file" ] || [ ! -s "$temp_file" ]; then
        # Resize to target width maintaining aspect ratio
        sips --resampleWidth $TARGET_WIDTH "$screenshot" --out "$temp_file" 2>/dev/null
        
        # Get new dimensions
        new_size=$(sips -g pixelWidth -g pixelHeight "$temp_file" 2>/dev/null | grep -E "pixelWidth|pixelHeight" | awk '{print $2}')
        new_width=$(echo "$new_size" | head -1)
        new_height=$(echo "$new_size" | tail -1)
        
        # If height is less than target, add padding (black background)
        if [ "$new_height" -lt "$TARGET_HEIGHT" ]; then
            padding=$(( ($TARGET_HEIGHT - $new_height) / 2 ))
            sips --padToHeightWidth $TARGET_HEIGHT $TARGET_WIDTH --padColor FFFFFF "$temp_file" --out "$output_path" 2>/dev/null
        # If height is more than target, crop from center
        elif [ "$new_height" -gt "$TARGET_HEIGHT" ]; then
            crop_y=$(( ($new_height - $TARGET_HEIGHT) / 2 ))
            sips --cropToHeightWidth $TARGET_HEIGHT $TARGET_WIDTH --cropOffset 0 $crop_y "$temp_file" --out "$output_path" 2>/dev/null
        else
            cp "$temp_file" "$output_path"
        fi
    else
        cp "$temp_file" "$output_path"
    fi
    
    # Final resize to exact dimensions (force)
    sips -z $TARGET_HEIGHT $TARGET_WIDTH "$output_path" --out "$output_path" 2>/dev/null
    
    # Verify final size
    final_size=$(sips -g pixelWidth -g pixelHeight "$output_path" 2>/dev/null | grep -E "pixelWidth|pixelHeight" | awk '{print $2}')
    final_width=$(echo "$final_size" | head -1)
    final_height=$(echo "$final_size" | tail -1)
    
    echo "   ✅ Yeni boyut: ${final_width}x${final_height} → $output_name"
    echo ""
    
    # Clean up temp file
    rm -f "$temp_file"
    
    counter=$((counter + 1))
done

echo "✅ Tüm screenshot'lar hazır!"
echo "📁 Konum: $OUTPUT_DIR"


