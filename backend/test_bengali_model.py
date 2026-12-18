from app.ai.real_audio_analyzer import predict_bengali_emotion


# Yahan apne audio ka actual path do
audio_path = r"D:\YOUR_AUDIO_PATH\b1.ogg"


emotion = predict_bengali_emotion(audio_path)


print("=" * 50)
print("BENGALI EMOTION TEST")
print("=" * 50)

print("Audio   :", audio_path)
print("Emotion :", emotion)