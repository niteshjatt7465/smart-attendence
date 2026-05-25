import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';

const MODEL_SOURCES = [
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights',
];

const MATCH_THRESHOLD = 0.45;

async function loadModelsFromUri(baseUrl) {
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(baseUrl),
    faceapi.nets.faceLandmark68Net.loadFromUri(baseUrl),
    faceapi.nets.faceRecognitionNet.loadFromUri(baseUrl),
  ]);
}

export function useFaceApi() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const labeledDescriptors = useRef(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      for (const url of MODEL_SOURCES) {
        try {
          await loadModelsFromUri(url);
          if (mounted) {
            setModelsLoaded(true);
            setLoading(false);
            setError(null);
          }
          return;
        } catch (e) {
          console.warn(`Face models failed from ${url}`, e);
        }
      }
      if (mounted) {
        setError('AI models failed to load. Check internet and refresh.');
        setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const buildMatcher = useCallback((students) => {
    if (!students?.length) {
      labeledDescriptors.current = null;
      return null;
    }
    const labeled = students
      .filter((s) => s.faceDescriptors?.length)
      .map((s) => {
        const descriptors = s.faceDescriptors.map((d) => new Float32Array(d));
        return new faceapi.LabeledFaceDescriptors(s._id, descriptors);
      });
    if (!labeled.length) return null;
    labeledDescriptors.current = new faceapi.FaceMatcher(labeled, MATCH_THRESHOLD);
    return labeledDescriptors.current;
  }, []);

  const detectFace = useCallback(
    async (video) => {
      if (!modelsLoaded || !video || video.readyState < 2) return null;
      return faceapi
        .detectSingleFace(
          video,
          new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();
    },
    [modelsLoaded]
  );

  const getDescriptor = useCallback(
    async (video) => {
      const detection = await detectFace(video);
      return detection?.descriptor || null;
    },
    [detectFace]
  );

  const matchFace = useCallback((descriptor) => {
    if (!labeledDescriptors.current || !descriptor) return null;
    const match = labeledDescriptors.current.findBestMatch(descriptor);
    if (match.label === 'unknown' || match.distance > MATCH_THRESHOLD) return null;
    return {
      studentId: match.label,
      distance: match.distance,
      confidence: Math.round((1 - match.distance) * 100),
    };
  }, []);

  const euclideanDistance = (a, b) => faceapi.euclideanDistance(a, b);

  return {
    modelsLoaded,
    loading,
    error,
    buildMatcher,
    detectFace,
    getDescriptor,
    matchFace,
    euclideanDistance,
    MATCH_THRESHOLD,
  };
}
