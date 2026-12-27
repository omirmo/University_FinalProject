import type { ChildProfile, SuggestionItem } from '../types';

export interface AlternativesResponse {
  suggestions: SuggestionItem[];
  message?: string;
  error?: string;
}

interface BackendResponse extends Partial<AlternativesResponse> {
  transcription?: string;
  recognizedFood?: string;
}

let sttAvailable = false;
const availabilityListeners = new Set<(available: boolean) => void>();

export function subscribeToSttAvailability(listener: (available: boolean) => void) {
  availabilityListeners.add(listener);
  listener(sttAvailable);
  return () => { availabilityListeners.delete(listener); };
}

let pending: {
  id: string;
  resolve: (response: BackendResponse) => void;
  reject: (error: Error) => void;
  timeout: number;
} | undefined;

function send(type: string, data: object) {
  window.parent.postMessage({ isStreamlitMessage: true, type, ...data }, window.location.origin);
}

export function connectToStreamlit() {
  if (window.parent === window) return;

  let lastHeight = 0;
  const syncHeight = () => {
    const height = Math.max(1, window.innerHeight);
    if (height !== lastHeight) {
      lastHeight = height;
      send('streamlit:setFrameHeight', { height });
    }
  };

  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.origin !== window.location.origin ||
        event.data?.type !== 'streamlit:render') return;

    syncHeight();
    sttAvailable = event.data.args?.stt_available === true;
    availabilityListeners.forEach(listener => listener(sttAvailable));
    const reply = event.data.args?.reply;
    if (!pending || !reply || reply.id !== pending.id) return;

    const active = pending;
    pending = undefined;
    window.clearTimeout(active.timeout);
    if (reply.error) {
      active.reject(new Error(reply.error));
    } else {
      active.resolve(reply);
    }
  });
  window.addEventListener('resize', syncHeight);
  send('streamlit:componentReady', { apiVersion: 1 });
  syncHeight();
}

function sendRequest(payload: object, timeoutMs: number): Promise<BackendResponse> {
  if (window.parent === window) {
    return Promise.reject(new Error('כדי לקבל חלופות, פתחו את YumWise דרך Streamlit.'));
  }

  if (pending) {
    window.clearTimeout(pending.timeout);
    pending.reject(new Error('הבקשה הוחלפה בבקשה חדשה.'));
  }

  const id = window.crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      pending = undefined;
      reject(new Error('התשובה התעכבה. נסו שוב בעוד רגע.'));
    }, timeoutMs);
    pending = { id, resolve, reject, timeout };
    send('streamlit:setComponentValue', {
      dataType: 'json',
      value: {
        id,
        ...payload,
      },
    });
  });
}

export async function fetchAlternativesApi(
  childProfile: ChildProfile,
  childRequest: string,
  maxSuggestions: number,
): Promise<AlternativesResponse> {
  const response = await sendRequest({
    inputType: 'text', childRequest,
    allergens: childProfile.allergens,
    dietaryRestrictions: childProfile.customDietaryRestrictions,
    maxSuggestions,
  }, 60000);
  return { suggestions: response.suggestions ?? [], message: response.message };
}

export async function transcribeAudioApi(audio: Blob): Promise<string> {
  if (!sttAvailable) throw new Error('שירות התמלול אינו זמין כרגע.');
  if (!audio.size) throw new Error('לא התקבלה הקלטה תקינה.');
  if (audio.size > 10 * 1024 * 1024) throw new Error('ההקלטה ארוכה מדי.');
  const audioBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('לא הצלחנו לקרוא את ההקלטה.'));
        return;
      }
      resolve(reader.result.substring(reader.result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(new Error('לא הצלחנו לקרוא את ההקלטה.'));
    reader.readAsDataURL(audio);
  });
  const response = await sendRequest({ inputType: 'voice', audio: audioBase64 }, 150000);
  if (!response.transcription?.trim()) throw new Error('לא התקבל תמלול.');
  return response.transcription.trim();
}

export async function recognizeDrawingApi(
  imageBase64: string
): Promise<string> {
  const response = await sendRequest(
    { inputType: 'recognize-drawing', imageBase64 },
    60000
  );

  return response.recognizedFood?.trim() ?? '';
}
