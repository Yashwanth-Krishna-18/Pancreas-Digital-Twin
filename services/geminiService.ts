
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from '../types.ts';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateExplanation = async (result: AnalysisResult): Promise<string> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    You are an expert AI research assistant specializing in medical imaging analysis. 
    Provide a concise, professional interpretation of the following pancreatic CT scan analysis results for a medical professional using 3D unet segmentation with 
    def build_unet(input_shape=(128, 128, 64, 1)):
    inputs = layers.Input(input_shape)

    c1 = layers.Conv3D(32, 3, activation='relu', padding='same')(inputs)
    c1 = layers.Conv3D(32, 3, activation='relu', padding='same')(c1)
    p1 = layers.MaxPooling3D(2)(c1)

    c2 = layers.Conv3D(64, 3, activation='relu', padding='same')(p1)
    c2 = layers.Conv3D(64, 3, activation='relu', padding='same')(c2)
    p2 = layers.MaxPooling3D(2)(c2)

    c3 = layers.Conv3D(128, 3, activation='relu', padding='same')(p2)
    c3 = layers.Conv3D(128, 3, activation='relu', padding='same')(c3)
    p3 = layers.MaxPooling3D(2)(c3)

    b = layers.Conv3D(256, 3, activation='relu', padding='same')(p3)
    b = layers.Conv3D(256, 3, activation='relu', padding='same')(b)

    u1 = layers.UpSampling3D(2)(b)
    u1 = layers.concatenate([u1, c3])
    c4 = layers.Conv3D(128, 3, activation='relu', padding='same')(u1)
    c4 = layers.Conv3D(128, 3, activation='relu', padding='same')(c4)

    u2 = layers.UpSampling3D(2)(c4)
    u2 = layers.concatenate([u2, c2])
    c5 = layers.Conv3D(64, 3, activation='relu', padding='same')(u2)
    c5 = layers.Conv3D(64, 3, activation='relu', padding='same')(c5)

    u3 = layers.UpSampling3D(2)(c5)
    u3 = layers.concatenate([u3, c1])
    c6 = layers.Conv3D(32, 3, activation='relu', padding='same')(u3)
    c6 = layers.Conv3D(32, 3, activation='relu', padding='same')(c6)

    outputs = layers.Conv3D(1, 1, activation='sigmoid')(c6)

    model = models.Model(inputs, outputs)
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    return model

model = build_unet()
model.summary().
and viualize the output with grad-cam + Heatmap+ SHAP for understanding where is the actual abnormality using 
def gradcam_heatmap(model, image):
    grad_model = tf.keras.models.Model(
        [model.inputs], [model.get_layer(index=-3).output, model.output]
    )
    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(image)
        loss = predictions
    grads = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2, 3))
    conv_outputs = conv_outputs[0]
    heatmap = tf.reduce_sum(tf.multiply(pooled_grads, conv_outputs), axis=-1)
    heatmap = np.maximum(heatmap, 0)
    heatmap /= tf.reduce_max(heatmap)
    return heatmap.numpy()

idx = random.randint(0, len(X_test)-1)
sample = X_test[idx][np.newaxis, ...]

heatmap = gradcam_heatmap(model, sample)
mid_slice = heatmap.shape[2]//2

plt.figure(figsize=(10,4))
plt.subplot(1,2,1)
plt.imshow(X_test[idx][:,:,mid_slice,0], cmap='gray')
plt.title("Original CT")

plt.subplot(1,2,2)
plt.imshow(X_test[idx][:,:,mid_slice,0], cmap='gray')
plt.imshow(heatmap[:,:,mid_slice], cmap='jet', alpha=0.5)
plt.title("Grad-CAM Heatmap")
plt.show()

#  SHAP Explainability
print("🔍 Running SHAP explainability...")
background = X_train[:5]
explainer = shap.GradientExplainer(model, background)
shap_values = explainer.shap_values(X_test[:2])

# Display SHAP explanation for one slice
shap.image_plot(shap_values[0][:, :, :, 32, :], -X_test[:2][:, :, :, 32, :]) 
    Explain the key metrics and what the SHAP visualization implies.

    Analysis for: ${result.name}
    ---
    Metrics:
    - Dice Coefficient: ${result.metrics.diceCoefficient.toFixed(2)} (Measures overlap between prediction and ground truth. Higher is better.)
    - Intersection over Union (IoU): ${result.metrics.iou.toFixed(2)} (Similar to Dice, measures overlap. Higher is better.)
    - Precision: ${result.metrics.precision.toFixed(2)} (Of the regions the model predicted as pancreas/tumor, how many were correct.)
    - Recall: ${result.metrics.recall.toFixed(2)} (Of all the actual pancreas/tumor regions, how many did the model find.)

    ---
    Explainability Insights:
    - SHAP Analysis: This shows the importance of different extracted image features (like texture, shape) for the model's output. The top features are the most impactful.
      - Top Feature: ${result.shapFeatures[0].name} (Importance: ${result.shapFeatures[0].value})
      - Second Feature: ${result.shapFeatures[1].name} (Importance: ${result.shapFeatures[1].value})
    
    ---
    Summary:
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating explanation from Gemini:", error);
    return "An error occurred while generating the explanation. Please check the console for details.";
  }
};