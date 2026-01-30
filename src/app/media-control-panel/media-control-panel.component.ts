import { Component, signal, computed, effect, ElementRef, ViewChild, AfterViewInit } from '@angular/core';

/**
 * COMPONENTE: MediaControlPanel
 * ARQUITECTURA: Zoneless (Sin Zone.js) utilizando exclusivamente Angular Signals.
 */
@Component({
    selector: 'app-media-control-panel',
    standalone: true,
    templateUrl: './media-control-panel.component.html',
    styleUrls: ['./media-control-panel.component.css']
})
export class MediaControlPanelComponent implements AfterViewInit {
    @ViewChild('audioPlayer') audioRef!: ElementRef<HTMLAudioElement>;

    // ==========================================
    // SECCIÓN 2: FUENTE DE LA VERDAD (Writable Signals)
    // Se eligen signals sobre variables normales para permitir que Angular
    // detecte cambios de forma granular sin necesidad de Zone.js.
    // ==========================================
    volume = signal(50);
    isPlaying = signal(false);
    currentTime = signal(0);
    duration = signal(0);
    fileName = signal('Esperando archivo...');
    errorMessage = signal<string | null>(null);

    // ==========================================
    // SECCIÓN 3: ESTADO DERIVADO (Computed Signals)
    // JUSTIFICACIÓN TÉCNICA: Se usa computed() en lugar de funciones getter
    // porque los computed son MEMOIZADOS. Esto significa que si el valor base
    // no cambia, el cálculo no se repite, ahorrando ciclos de CPU y memoria.
    // ==========================================
    displayTime = computed(() => {
        const t = Math.floor(this.currentTime());
        const min = Math.floor(t / 60).toString().padStart(2, '0');
        const sec = (t % 60).toString().padStart(2, '0');
        return `${min}:${sec}`;
    });

    volumeIcon = computed(() => {
        const v = this.volume();
        if (v === 0) return '🔇';
        if (v < 30) return '🔈';
        if (v < 70) return '🔉';
        return '🔊';
    });

    constructor() {
        // ==========================================
        // SECCIÓN 4: GESTIÓN DE EFECTOS SECUNDARIOS (Effects)
        // JUSTIFICACIÓN TÉCNICA: Se usa effect() aquí porque necesitamos
        // sincronizar el estado reactivo con una API IMPERATIVA externa 
        // a Angular (el hardware/API de Audio del navegador). 
        // No se puede hacer de forma declarativa pura.
        // ==========================================

        // Sincronización de reproducción: Controla el hardware de audio real.
        effect(() => {
            const playing = this.isPlaying();
            if (!this.audioRef) return;

            if (playing) {
                this.audioRef.nativeElement.play().catch(err => {
                    this.isPlaying.set(false);
                    this.errorMessage.set('Error: El navegador bloqueó o no reconoce el audio.');
                });
            } else {
                this.audioRef.nativeElement.pause();
            }
        });

        // Sincronización de volumen y almacenamiento persistente (localStorage)
        effect(() => {
            const vol = this.volume();
            if (this.audioRef) {
                this.audioRef.nativeElement.volume = vol / 100;
            }
            // Sincronización con almacenamiento externo
            localStorage.setItem('media_volume', vol.toString());
        });
    }

    ngAfterViewInit() {
        // Inicialización de listeners de error nativos
        if (this.audioRef) {
            this.audioRef.nativeElement.onerror = () => {
                this.errorMessage.set('Error: El formato del archivo no es compatible o está dañado.');
                this.isPlaying.set(false);
            };
        }
    }

    // ==========================================
    // SECCIÓN 5: DESAFÍO DE INGENIERÍA (Lógica de Mute)
    // El volumen se restaura correctamente gracias a que capturamos
    // el estado previo antes de aplicar el signal.set(0).
    // ==========================================
    previousVolume = signal<number | null>(null);

    toggleMute() {
        if (this.volume() === 0 && this.previousVolume() !== null) {
            this.volume.set(this.previousVolume()!);
            this.previousVolume.set(null);
        } else {
            this.previousVolume.set(this.volume());
            this.volume.set(0);
        }
    }

    togglePlay() {
        if (!this.audioRef.nativeElement.src || this.audioRef.nativeElement.src === window.location.href) {
            this.errorMessage.set('Por favor, selecciona un archivo MP3 válido primero.');
            return;
        }
        this.isPlaying.update(v => !v);
    }

    addTime() {
        const newTime = this.currentTime() + 5;
        this.currentTime.set(newTime);
        this.audioRef.nativeElement.currentTime = newTime;
    }

    changeVolume(event: Event) {
        const value = Number((event.target as HTMLInputElement).value);
        this.volume.set(value);
    }

    // Eventos del Audio Nativo
    onTimeUpdate() {
        this.currentTime.set(this.audioRef.nativeElement.currentTime);
    }

    onMetadataLoaded() {
        this.duration.set(this.audioRef.nativeElement.duration);
        this.errorMessage.set(null);
    }

    onEnded() {
        this.isPlaying.set(false);
        this.currentTime.set(0);
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            const file = input.files[0];
            this.errorMessage.set(null);
            this.fileName.set(file.name);

            const url = URL.createObjectURL(file);
            this.audioRef.nativeElement.src = url;
            this.audioRef.nativeElement.load();
            this.isPlaying.set(true);
        }
    }
}
