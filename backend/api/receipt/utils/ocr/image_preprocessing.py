import cv2
import numpy as np


def resizeMax(img,max_dim: int = 2000):
    h, w = img.shape[:2]
    if max(h, w) > max_dim:
        scale = max_dim / max(h, w)
        img = cv2.resize(img, (int(w * scale), int(h * scale)))
    return img

def prepareForOcr(img, scale_for_ocr, max_dim):
    img = resizeMax(img, max_dim=max_dim)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) if img.ndim == 3 else img
    denoised = cv2.fastNlMeansDenoising(gray, None, 25, 7, 21)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    gray_enh = clahe.apply(denoised)
    th = cv2.adaptiveThreshold(
        gray_enh, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY,
        31, 10
    )

    gray_big = upscale(gray_enh, scale_for_ocr)
    gray_big_sharp = unsharp(gray_big, strength=0.4, sigma=0.8)
    return gray_big_sharp, th

def unsharp(img_gray: np.ndarray, strength: float = 0.4, sigma: float = 0.8):
    blur = cv2.GaussianBlur(img_gray, (0, 0), sigmaX=sigma)
    sharp = cv2.addWeighted(img_gray, 1.0 + strength, blur, -strength, 0)
    return sharp


def upscale(img: np.ndarray, scale: float = 1.6) -> np.ndarray:
    h, w = img.shape[:2]
    return cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_LANCZOS4)
  