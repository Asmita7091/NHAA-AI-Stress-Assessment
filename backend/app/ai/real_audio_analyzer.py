import os
import joblib
import librosa
import numpy as np
import pandas as pd


# =========================================================
# MODEL PATH
# =========================================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

MODEL_DIR = os.path.join(
    BASE_DIR,
    "models"
)

SVM_PATH = os.path.join(
    MODEL_DIR,
    "bengali_emotion_svm.joblib"
)

SCALER_PATH = os.path.join(
    MODEL_DIR,
    "bengali_emotion_scaler.joblib"
)

FEATURES_PATH = os.path.join(
    MODEL_DIR,
    "bengali_feature_cols.joblib"
)


# =========================================================
# CHECK MODEL FILES
# =========================================================

print("=" * 60)
print("🇧🇩 Loading Bengali Emotion Model")
print("=" * 60)

for path in [
    SVM_PATH,
    SCALER_PATH,
    FEATURES_PATH
]:

    if not os.path.exists(path):

        raise FileNotFoundError(
            f"Model file not found: {path}"
        )


# =========================================================
# LOAD MODEL
# =========================================================

bengali_svm = joblib.load(
    SVM_PATH
)

bengali_scaler = joblib.load(
    SCALER_PATH
)

bengali_feature_cols = joblib.load(
    FEATURES_PATH
)

print(
    "✅ Bengali SVM loaded"
)

print(
    "✅ Bengali scaler loaded"
)

print(
    "✅ Bengali feature list loaded"
)

print(
    "📊 Number of features:",
    len(bengali_feature_cols)
)

print("=" * 60)


# =========================================================
# FEATURE EXTRACTION
# =========================================================

def extract_bengali_features(filepath):

    if not os.path.exists(filepath):

        raise FileNotFoundError(
            f"Audio file not found: {filepath}"
        )

    # -----------------------------------------------------
    # Load audio
    # -----------------------------------------------------

    y, sr = librosa.load(
        filepath,
        sr=16000,
        mono=True
    )

    if y is None or len(y) == 0:

        raise ValueError(
            "Audio file is empty or could not be decoded."
        )

    # -----------------------------------------------------
    # MFCC
    # -----------------------------------------------------

    mfcc = librosa.feature.mfcc(
        y=y,
        sr=sr,
        n_mfcc=40
    )

    # -----------------------------------------------------
    # Delta
    # -----------------------------------------------------

    delta = librosa.feature.delta(
        mfcc
    )

    # -----------------------------------------------------
    # Delta-Delta
    # -----------------------------------------------------

    delta2 = librosa.feature.delta(
        mfcc,
        order=2
    )

    features = {}

    # -----------------------------------------------------
    # MFCC mean + std
    # -----------------------------------------------------

    for i in range(40):

        features[
            f"mfcc_{i+1}_mean"
        ] = float(
            np.mean(mfcc[i])
        )

        features[
            f"mfcc_{i+1}_std"
        ] = float(
            np.std(mfcc[i])
        )

    # -----------------------------------------------------
    # Delta mean
    # -----------------------------------------------------

    for i in range(40):

        features[
            f"delta_{i+1}_mean"
        ] = float(
            np.mean(delta[i])
        )

    # -----------------------------------------------------
    # Delta-Delta mean
    # -----------------------------------------------------

    for i in range(40):

        features[
            f"delta2_{i+1}_mean"
        ] = float(
            np.mean(delta2[i])
        )

    # -----------------------------------------------------
    # Energy
    # -----------------------------------------------------

    rms = librosa.feature.rms(
        y=y
    )[0]

    features[
        "energy_mean"
    ] = float(
        np.mean(rms)
    )

    features[
        "energy_std"
    ] = float(
        np.std(rms)
    )

    # -----------------------------------------------------
    # Zero Crossing Rate
    # -----------------------------------------------------

    zcr = librosa.feature.zero_crossing_rate(
        y
    )[0]

    features[
        "zcr_mean"
    ] = float(
        np.mean(zcr)
    )

    features[
        "zcr_std"
    ] = float(
        np.std(zcr)
    )

    # -----------------------------------------------------
    # Duration
    # -----------------------------------------------------

    features[
        "duration"
    ] = float(
        len(y) / sr
    )

    return features


# =========================================================
# PREDICT BENGALI EMOTION
# =========================================================

def predict_bengali_emotion(audio_path):

    print(
        "🎙️ Bengali emotion prediction started..."
    )

    # -----------------------------------------------------
    # Extract features
    # -----------------------------------------------------

    features = extract_bengali_features(
        audio_path
    )

    # -----------------------------------------------------
    # Convert to DataFrame
    # -----------------------------------------------------

    feature_df = pd.DataFrame(
        [features]
    )

    # -----------------------------------------------------
    # EXACT SAME FEATURE ORDER
    # -----------------------------------------------------

    feature_df = feature_df.reindex(
        columns=bengali_feature_cols,
        fill_value=0
    )

    # -----------------------------------------------------
    # Scale
    # -----------------------------------------------------

    X_scaled = bengali_scaler.transform(
        feature_df
    )

    # -----------------------------------------------------
    # Prediction
    # -----------------------------------------------------

    prediction = bengali_svm.predict(
        X_scaled
    )[0]

    prediction = str(
        prediction
    ).lower()

    print(
        "🎭 Bengali Emotion:",
        prediction
    )

    return prediction