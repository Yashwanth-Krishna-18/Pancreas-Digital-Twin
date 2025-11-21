
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // The result includes the Base64 prefix (e.g., "data:image/png;base64,"), which we need to remove.
        const base64Data = reader.result.split(',')[1];
        resolve(base64Data);
      } else {
        reject(new Error('Failed to read blob as Base64 string.'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateHeatmapOverlay = (
  base64Image: string,
  xPercent: number,
  yPercent: number,
  radiusPercent: number
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }

      // Coordinates are percentages of the image dimensions
      const x = (xPercent / 100) * canvas.width;
      const y = (yPercent / 100) * canvas.height;
      
      // Ensure radius is visible (min 20px) but proportional
      const r = Math.max((radiusPercent / 100) * canvas.width, 30); 

      // Create Radial Gradient for the "Hotspot" (Grad-CAM style)
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 2.5);
      
      // "Jet"-like colormap simulation for attention map
      // Center: High activation (Red)
      gradient.addColorStop(0, "rgba(255, 0, 0, 0.9)"); 
      // Mid: Medium activation (Yellow)
      gradient.addColorStop(0.4, "rgba(255, 255, 0, 0.6)"); 
      // Outer: Low activation (Green/Cyan)
      gradient.addColorStop(0.7, "rgba(0, 255, 255, 0.3)"); 
      // Edge: No activation (Transparent)
      gradient.addColorStop(1, "rgba(0, 0, 255, 0)"); 

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Return base64 without prefix
      const dataUrl = canvas.toDataURL("image/png");
      const base64 = dataUrl.split(',')[1];
      resolve(base64);
    };
    img.onerror = (err) => reject(new Error("Failed to load image for processing"));
    img.src = `data:image/png;base64,${base64Image}`;
  });
};
