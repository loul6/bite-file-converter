/**
 * @fileoverview Componente principal de la aplicación Bite File Converter.
 *
 * NOTA DE ESTILO: Se ha modificado el contenedor principal para centrar la tarjeta
 * horizontalmente y anclarla ligeramente hacia la parte superior (con pt-20),
 * en lugar de centrarla verticalmente, lo que mejora la estética en pantallas grandes.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- TIPOS ---

type AppScreen = 'welcome' | 'selection' | 'upload' | 'loading' | 'success' | 'download';

interface ConversionType {
  label: string;
  fromExtension: string;
  toExtension: string;
}

// --- CONSTANTES ---

const CONVERSION_TYPES: ConversionType[] = [
  { label: 'PDF a DOCX', fromExtension: 'pdf', toExtension: 'docx' },
  { label: 'JPG a PNG', fromExtension: 'jpg', toExtension: 'png' },
  { label: 'MP4 a MP3', fromExtension: 'mp4', toExtension: 'mp3' },
];

const VOICE_MESSAGES = {
  welcome: 'Bienvenido a Bite, tu convertidor asistido por voz. Presiona Enter para comenzar.',
  selectionConfirm: (type: string) => `Has seleccionado ${type}. Presiona Enter para confirmar o usa las flechas para cambiar.`,
  noFileSelected: 'Por favor, selecciona un archivo presionando Enter. Recuerda que la conversión requiere el archivo correcto.',
  uploadReturnToMenu: 'Presiona el número uno para volver al menú de selección.',
  loading: 'El archivo se está procesando. Por favor, espera unos momentos.',
  success: 'Conversión completada. Presiona Enter para iniciar la descarga.',
  returnToMenu: 'Descarga finalizada. Presiona el número uno para volver al menú principal y realizar otra conversión.',
  fileSelected: (fileName: string) => `Archivo seleccionado: ${fileName}. Presiona Enter para comenzar la conversión.`,
};

// --- SERVICIO DE VOZ NATIVO (Web Speech API) ---

const synth = window.speechSynthesis;

const speakText = (text: string): void => {
  if (!synth) {
    console.warn("Web Speech API no soportada por este navegador.");
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES'; 

  const voices = synth.getVoices();
  const spanishVoice = voices.find(voice => voice.lang === 'es-ES' || voice.lang === 'es_ES');
  
  if (spanishVoice) {
    utterance.voice = spanishVoice;
  } else {
    utterance.voice = voices.find(voice => voice.default) || null;
  }

  synth.speak(utterance);
};


// --- Componentes de UI Auxiliares ---

interface ScreenProps {
  children: React.ReactNode;
  id: string;
}
const Screen: React.FC<ScreenProps> = ({ children, id }) => (
  <div 
    id={id} 
    className="fade-in-up bg-black bg-opacity-40 backdrop-blur-md p-10 rounded-3xl shadow-2xl shadow-blue-500/20 text-white text-center max-w-2xl w-full mx-4 sm:w-3/4 md:w-2/3 lg:w-1/2 transition-all duration-500 ease-in-out border border-blue-500/30"
  >
    {children}
  </div>
);

const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center">
    <div className="w-20 h-20 border-4 border-t-4 border-cyan-400 border-opacity-20 rounded-full animate-spin-fast"></div>
  </div>
);


// --- Componente Principal de la Aplicación ---

function App() {
  // --- Estado de la Aplicación ---
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [selectedConversionIndex, setSelectedConversionIndex] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFileName, setDownloadFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- Referencias ---
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastSpokenTextRef = useRef<string>(''); 
  const timeoutRef = useRef<number | null>(null); 

  // --- Funciones Principales ---

  const speak = useCallback((text: string) => {
    if (lastSpokenTextRef.current === text) return; 
    
    lastSpokenTextRef.current = text; 

    speakText(text);

  }, []); 

  const handleStartConversion = async () => {
    if (!selectedFile) {
      speak(VOICE_MESSAGES.noFileSelected);
      return;
    }
    
    const conversionType = CONVERSION_TYPES[selectedConversionIndex];
    const originalFileNameParts = selectedFile.name.split('.');
    const originalExtension = originalFileNameParts.pop()?.toLowerCase();
    
    if (originalExtension !== conversionType.fromExtension) {
      lastSpokenTextRef.current = ''; 
      speak(`El archivo seleccionado no coincide. Se esperaba un archivo .${conversionType.fromExtension}.`);
      setCurrentScreen('upload'); 
      setSelectedFile(null);
      setDownloadUrl(null);
      return;
    }

    setIsLoading(true);
    setCurrentScreen('loading');
    lastSpokenTextRef.current = ''; 

    const fileNameWithoutExtension = originalFileNameParts.slice(0).join('.');

    await new Promise((resolve) => setTimeout(resolve, 3000)); 

    const newFileName = `${fileNameWithoutExtension}.${conversionType.toExtension}`;
    const dummyContent = `Este es un archivo convertido simulado de ${conversionType.label}.`;
    const blob = new Blob([dummyContent], { type: 'text/plain' });

    const url = URL.createObjectURL(blob);
    setDownloadUrl(url);
    setDownloadFileName(newFileName);

    setIsLoading(false);
    setCurrentScreen('success');
    lastSpokenTextRef.current = ''; 
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      lastSpokenTextRef.current = ''; 
      speak(VOICE_MESSAGES.fileSelected(file.name));
    } else {
      setSelectedFile(null);
      lastSpokenTextRef.current = '';
      speak(VOICE_MESSAGES.noFileSelected);
    }
    event.target.value = ''; 
  };


  // --- Efectos Secundarios (Hooks) ---

  useEffect(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    lastSpokenTextRef.current = ''; 

    if (currentScreen === 'selection') {
      const selectedOption = CONVERSION_TYPES[selectedConversionIndex];
      speak(selectedOption.label);

      timeoutRef.current = window.setTimeout(() => {
        speak(VOICE_MESSAGES.selectionConfirm(selectedOption.label));
      }, 1500);

    } else if (currentScreen === 'upload') {
      const currentConversionType = CONVERSION_TYPES[selectedConversionIndex].label;
      const expectedExtension = CONVERSION_TYPES[selectedConversionIndex].fromExtension;
      if (!selectedFile) {
        speak(`Modo de carga para ${currentConversionType}. Por favor, selecciona un archivo punto ${expectedExtension}. ${VOICE_MESSAGES.uploadReturnToMenu}`);
      } else {
        speak(VOICE_MESSAGES.fileSelected(selectedFile.name));
      }
    } else if (currentScreen === 'loading') {
      speak(VOICE_MESSAGES.loading);
    } else if (currentScreen === 'success') {
      speak(VOICE_MESSAGES.success);
    } else if (currentScreen === 'download') {
      speak(VOICE_MESSAGES.returnToMenu);
    } else if (currentScreen === 'welcome') {
      speak(VOICE_MESSAGES.welcome);
    }
    
    return () => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScreen, selectedConversionIndex, selectedFile, speak]);

  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      if (isLoading) return;

      switch (currentScreen) {
        case 'welcome':
          if (event.key === 'Enter') {
            event.preventDefault();
            setCurrentScreen('selection');
          }
          break;

        case 'selection':
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            lastSpokenTextRef.current = '';
            setSelectedConversionIndex((p) => (p > 0 ? p - 1 : CONVERSION_TYPES.length - 1));
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            lastSpokenTextRef.current = '';
            setSelectedConversionIndex((p) => (p < CONVERSION_TYPES.length - 1 ? p + 1 : 0));
          } else if (event.key === 'Enter') {
            event.preventDefault();
            setCurrentScreen('upload');
            setSelectedFile(null); 
            setDownloadUrl(null);
            lastSpokenTextRef.current = '';
          }
          break;

        case 'upload':
          if (event.key === 'Enter') {
            event.preventDefault();
            if (!selectedFile) {
              fileInputRef.current?.click();
            } else {
              await handleStartConversion();
            }
          } else if (event.key === '1') {
            event.preventDefault();
            setCurrentScreen('selection');
            lastSpokenTextRef.current = ''; 
          }
          break;

        case 'success':
          if (event.key === 'Enter' && downloadUrl) {
            event.preventDefault();
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = downloadFileName || 'converted-file';
            a.click();
            
            setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
            
            setCurrentScreen('download');
            lastSpokenTextRef.current = ''; 
          }
          break;

        case 'download':
          if (event.key === '1') {
            event.preventDefault();
            setCurrentScreen('selection');
            setSelectedConversionIndex(0);
            lastSpokenTextRef.current = '';
          }
          break;

        default:
          break;
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentScreen, isLoading, downloadUrl, selectedFile, downloadFileName, handleStartConversion]);


  // --- Renderizado del Componente ---

  const renderScreen = () => {
    const selectedType = CONVERSION_TYPES[selectedConversionIndex];

    switch (currentScreen) {
      case 'welcome':
        return (
          <Screen id="welcome-screen">
            <h1 className="text-6xl font-black mb-4 text-gray-100 drop-shadow-lg">Bienvenido a <span className="text-cyan-300">Bite</span></h1>
            <p className="text-2xl mb-8 text-gray-300 animate-pulse-subtle">Tu convertidor estrella.</p>
            <p className="text-xl text-gray-300">Presiona <span className="font-bold text-cyan-300">Enter</span> para continuar.</p>
          </Screen>
        );
      case 'selection':
        return (
          <Screen id="selection-screen">
            <h2 className="text-4xl font-bold mb-8 text-gray-100">Selecciona el tipo de conversión</h2>
            <div role="menu" className="space-y-4">
              {CONVERSION_TYPES.map((type, index) => (
                <div
                  key={type.label}
                  role="menuitem"
                  tabIndex={-1} 
                  aria-selected={index === selectedConversionIndex}
                  className={`
                    p-4 rounded-xl text-2xl font-semibold cursor-pointer
                    transition-all duration-300 ease-in-out
                    ${index === selectedConversionIndex
                      ? 'bg-blue-600/50 shadow-cyan-500/50 shadow-lg scale-105 ring-2 ring-cyan-400 text-white'
                      : 'bg-gray-800/50 hover:bg-gray-700/50 shadow-md text-gray-300'
                    }
                  `}
                >
                  {type.label}
                </div>
              ))}
            </div>
            <p className="mt-8 text-lg text-gray-300">Usa las <span className="font-bold text-cyan-300">flechas</span> para navegar y <span className="font-bold text-cyan-300">Enter</span> para seleccionar.</p>
          </Screen>
        );
      case 'upload':
        return (
          <Screen id="upload-screen">
            <h2 className="text-4xl font-bold mb-6 text-gray-100">Cargar para {selectedType.label}</h2>
            <p className="text-xl mb-4 text-gray-300">Se espera un archivo <span className="font-bold text-cyan-300">.{selectedType.fromExtension}</span></p>
            <div className="flex flex-col items-center justify-center space-y-6 my-6">
              <label htmlFor="file-upload" className="block text-xl text-gray-300">
                Archivo: <span className="font-semibold text-cyan-300">{selectedFile ? selectedFile.name : 'Ninguno'}</span>
              </label>
              <input 
                type="file" 
                id="file-upload" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept={`.${selectedType.fromExtension}`} 
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-md text-white text-xl font-bold transition-all duration-200 transform hover:scale-105"
              >
                {selectedFile ? 'Cambiar Archivo' : 'Seleccionar Archivo'}
              </button>
            </div>
            <p className="mt-6 text-lg text-gray-300">
              Presiona <span className="font-bold text-cyan-300">Enter</span> para {selectedFile ? 'iniciar la conversión' : 'seleccionar un archivo'}.
            </p>
             <p className="mt-4 text-sm text-gray-400">
              O presiona <span className="font-bold text-cyan-300">1</span> para volver.
            </p>
          </Screen>
        );
      case 'loading':
        return (
          <Screen id="loading-screen">
            <h2 className="text-4xl font-bold mb-8 text-gray-100">Procesando...</h2>
            <LoadingSpinner />
            <p className="mt-8 text-xl text-gray-300 animate-pulse-subtle">{VOICE_MESSAGES.loading}</p>
          </Screen>
        );
      case 'success':
        return (
          <Screen id="success-screen">
            <h2 className="text-5xl font-bold mb-6 text-green-400">¡Éxito!</h2>
            <p className="text-xl mb-8 text-gray-200">Tu archivo ha sido convertido.</p>
            <p className="text-lg text-gray-300">Presiona <span className="font-bold text-cyan-300">Enter</span> para descargar <br/> <span className="font-bold text-cyan-300 mt-2 inline-block">{downloadFileName}</span>.</p>
          </Screen>
        );
      case 'download':
        return (
          <Screen id="download-screen">
            <h2 className="text-4xl font-bold mb-6 text-gray-100">Descarga Completa</h2>
            <p className="text-xl mb-8 text-gray-200">¡Gracias por usar Bite!</p>
            <p className="text-lg text-gray-300">Presiona <span className="font-bold text-cyan-300">1</span> para una nueva conversión.</p>
          </Screen>
        );
      default:
        return null;
    }
  };

  return (
    // CAMBIO CLAVE AQUÍ: Eliminamos 'justify-center items-center' y agregamos 'pt-20'
    <div className="flex flex-col items-center min-h-screen bg-gray-900 font-inter pt-20"> 
      <style>
        {`
          /* Define la fuente Inter y el fondo base */
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
          .font-inter {
            font-family: 'Inter', sans-serif;
          }

          /* Animación de spin rápida para el spinner de carga */
          @keyframes spin-fast {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
          .animate-spin-fast {
            animation: spin-fast 0.6s linear infinite;
          }

          /* Animación de entrada de pantalla (fade-in-up) */
          @keyframes fade-in-up {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .fade-in-up {
            animation: fade-in-up 0.5s ease-out forwards;
          }
          
          /* Animación sutil de pulso para el texto */
          @keyframes pulse-subtle {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
          .animate-pulse-subtle {
            animation: pulse-subtle 2s infinite;
          }
        `}
      </style>
      
      {renderScreen()}
      <div aria-live="polite" className="sr-only">
      </div>
    </div>
  );
}

export default App;
