import { Component, OnDestroy, Inject, PLATFORM_ID,NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { EncryptionService } from './services/encryption.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})


export class AppComponent implements OnDestroy {
  // State
  name = '';
  isListening = false;
  encryptedResult = '';
  privateKey = '';
  errorMessage = '';
  isLoading = false;
  showPrivateKey = false;

  private recognition: any = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private encryptionService: EncryptionService,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.setupSpeechRecognition();
  }

  // Initialize the Web Speech API - only works in the browser, not during SSR
  private setupSpeechRecognition(): void {
    if (!this.isBrowser) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.errorMessage = 'Tu navegador no soporta reconocimiento de voz. Prueba con Chrome.';
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'es-MX';
    this.recognition.continuous = false;
    this.recognition.interimResults = true; // Fill input in real-time as you speak

    // Called every time speech is detected (interim and final results)
    this.recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      // Validation: only alphanumeric chars, max 15 characters
      this.ngZone.run(() => {
        this.name = transcript
          .replace(/[^a-zA-Z0-9 ]/g, '')
          .slice(0, 15);
      });
    };

    this.recognition.onend = () => {
      this.ngZone.run(() => {
        this.isListening = false;
      });
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech error:', event.error);
      this.isListening = false;
      this.errorMessage = 'Error en el reconocimiento de voz. Intenta de nuevo.';
    };
  }

  // Toggle the microphone on/off (like a click handler in React)
  toggleListening(): void {
    if (!this.recognition) {
    this.errorMessage = 'Tu navegador no soporta reconocimiento de voz.';
    return;
  }

  if (this.isListening) {
    this.recognition.stop();
    this.isListening = false;
    } else {
      this.name = '';
      this.encryptedResult = '';
      this.privateKey = '';
      this.errorMessage = '';
      this.showPrivateKey = false;
      this.recognition.start();
      this.isListening = true;
    }
  }

  get characterCount(): number {
    return this.name.length;
  }

  get isMicSupported(): boolean {
    if (!this.isBrowser) return false;
    return !!(
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    );
  }

  onSubmit(): void {
    if (!this.name.trim()) {
      this.errorMessage = 'Por favor, dicta tu nombre primero.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.encryptedResult = '';

    this.encryptionService.encrypt(this.name).subscribe({
      next: (response) => {
        this.encryptedResult = response.encrypted;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage =
          'Error al conectar con el servidor. Asegúrate de que el backend esté corriendo en el puerto 3000.';
        this.isLoading = false;
      },
    });
  }

  // Fetch and show the private key for decryption
  loadPrivateKey(): void {
    this.encryptionService.getPrivateKey().subscribe({
      next: (response) => {
        this.privateKey = response.privateKey;
        this.showPrivateKey = true;
      },
      error: () => {
        this.errorMessage = 'No se pudo obtener la llave privada.';
      },
    });
  }

  // Cleanup when component is destroyed
  ngOnDestroy(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }
}
