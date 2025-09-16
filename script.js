// Dados baseados em estudos científicos sobre biomecânica cervical
const NECK_FORCE_DATA = {
    0: 5.5,   // Posição neutra
    15: 12,   // 15 graus
    30: 18,   // 30 graus
    45: 22,   // 45 graus
    60: 27    // 60 graus
};

// Configurações dos dispositivos
const DEVICE_CONFIG = {
    phone: {
        emoji: '📱',
        name: 'Celular',
        typicalAngle: 45
    },
    laptop: {
        emoji: '💻',
        name: 'Notebook',
        typicalAngle: 15
    },
    tablet: {
        emoji: '📱',
        name: 'Tablet',
        typicalAngle: 30
    }
};

class NeckImpactSimulator {
    constructor() {
        this.currentAngle = 0;
        this.currentDevice = 'phone';
        this.initializeElements();
        this.bindEvents();
        this.updateSimulation();
    }

    initializeElements() {
        this.angleSlider = document.getElementById('angleSlider');
        this.angleDisplay = document.getElementById('angleDisplay');
        this.head = document.getElementById('head');
        this.neck = document.getElementById('neck');
        this.device = document.getElementById('device');
        this.forceBar = document.getElementById('forceBar');
        this.forceValue = document.getElementById('forceValue');
        this.neckForce = document.getElementById('neckForce');
        this.loadIncrease = document.getElementById('loadIncrease');
        this.riskLevel = document.getElementById('riskLevel');
        this.deviceButtons = document.querySelectorAll('.device-btn');
    }

    bindEvents() {
        this.angleSlider.addEventListener('input', (e) => {
            this.currentAngle = parseInt(e.target.value);
            this.updateSimulation();
        });

        this.deviceButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.deviceButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentDevice = btn.dataset.device;
                this.updateDevice();
            });
        });
    }

    // Função para calcular a força no pescoço baseada no ângulo
    calculateNeckForce(angle) {
        // Interpolação linear entre os pontos conhecidos
        const angles = Object.keys(NECK_FORCE_DATA).map(Number).sort((a, b) => a - b);
        
        if (angle <= angles[0]) return NECK_FORCE_DATA[angles[0]];
        if (angle >= angles[angles.length - 1]) return NECK_FORCE_DATA[angles[angles.length - 1]];

        // Encontrar os dois pontos mais próximos para interpolação
        let lowerAngle = angles[0];
        let upperAngle = angles[angles.length - 1];

        for (let i = 0; i < angles.length - 1; i++) {
            if (angle >= angles[i] && angle <= angles[i + 1]) {
                lowerAngle = angles[i];
                upperAngle = angles[i + 1];
                break;
            }
        }

        // Interpolação linear
        const lowerForce = NECK_FORCE_DATA[lowerAngle];
        const upperForce = NECK_FORCE_DATA[upperAngle];
        const ratio = (angle - lowerAngle) / (upperAngle - lowerAngle);
        
        return lowerForce + (upperForce - lowerForce) * ratio;
    }

    // Função para determinar o nível de risco
    getRiskLevel(force) {
        if (force <= 12) return { level: 'Baixo', class: 'risk-low' };
        if (force <= 20) return { level: 'Médio', class: 'risk-medium' };
        return { level: 'Alto', class: 'risk-high' };
    }

    updateSimulation() {
        // Atualizar display do ângulo
        this.angleDisplay.textContent = `${this.currentAngle}°`;

        // Calcular força no pescoço
        const neckForce = this.calculateNeckForce(this.currentAngle);
        const baseForce = NECK_FORCE_DATA[0];
        const loadIncrease = ((neckForce - baseForce) / baseForce * 100);

        // Atualizar elementos visuais
        this.updatePostureVisualization();
        this.updateForceIndicator(neckForce);
        this.updateResults(neckForce, loadIncrease);
    }

    updatePostureVisualization() {
        // Rotacionar cabeça e pescoço baseado no ângulo
        const headRotation = this.currentAngle;
        const neckRotation = this.currentAngle * 0.7; // Pescoço rotaciona menos que a cabeça

        this.head.style.transform = `rotate(${headRotation}deg)`;
        this.neck.style.transform = `rotate(${neckRotation}deg)`;

        // Ajustar posição do dispositivo
        const deviceOffset = this.currentAngle * 2;
        this.device.style.transform = `translateY(${deviceOffset}px)`;

        // Adicionar efeito de tensão visual
        const tensionIntensity = Math.min(this.currentAngle / 60, 1);
        const redComponent = Math.floor(255 * tensionIntensity);
        const greenComponent = Math.floor(255 * (1 - tensionIntensity));
        
        this.neck.style.backgroundColor = `rgb(${255 - redComponent + 100}, ${greenComponent + 150}, ${150})`;
    }

    updateForceIndicator(force) {
        const maxForce = NECK_FORCE_DATA[60];
        const percentage = (force / maxForce) * 100;
        
        this.forceBar.style.setProperty('--force-percentage', `${percentage}%`);
        this.forceValue.textContent = `${force.toFixed(1)} kg`;

        // Atualizar cor da barra baseada na força
        if (force <= 12) {
            this.forceBar.style.background = 'linear-gradient(to right, #4CAF50, #8BC34A)';
        } else if (force <= 20) {
            this.forceBar.style.background = 'linear-gradient(to right, #FFC107, #FF9800)';
        } else {
            this.forceBar.style.background = 'linear-gradient(to right, #FF5722, #F44336)';
        }

        // Animar a barra
        const indicator = this.forceBar.querySelector('::after') || this.forceBar;
        if (this.forceBar.style.setProperty) {
            this.forceBar.style.setProperty('--indicator-width', `${percentage}%`);
        }
    }

    updateResults(force, loadIncrease) {
        this.neckForce.textContent = `${force.toFixed(1)} kg`;
        this.loadIncrease.textContent = `${loadIncrease.toFixed(0)}%`;

        const risk = this.getRiskLevel(force);
        this.riskLevel.textContent = risk.level;
        this.riskLevel.className = `value risk-level ${risk.class}`;
    }

    updateDevice() {
        const config = DEVICE_CONFIG[this.currentDevice];
        this.device.textContent = config.emoji;
        
        // Sugerir ângulo típico para o dispositivo
        this.angleSlider.value = config.typicalAngle;
        this.currentAngle = config.typicalAngle;
        this.updateSimulation();
    }
}

// Adicionar animações e efeitos visuais adicionais
class VisualEffects {
    static addParticleEffect(element, angle) {
        // Criar efeito de partículas para mostrar tensão
        if (angle > 30) {
            element.style.boxShadow = `0 0 ${angle/2}px rgba(255, 0, 0, 0.3)`;
        } else {
            element.style.boxShadow = 'none';
        }
    }

    static addPulseEffect(element, intensity) {
        if (intensity > 0.7) {
            element.style.animation = 'pulse 1s infinite';
        } else {
            element.style.animation = 'none';
        }
    }
}

// Adicionar CSS para animações
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
    
    .force-bar::after {
        width: var(--indicator-width, 20%);
    }
    
    .posture-display {
        transition: all 0.3s ease;
    }
    
    .head, .neck {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
`;
document.head.appendChild(style);

// Inicializar o simulador quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new NeckImpactSimulator();
    
    // Adicionar tooltips informativos
    addTooltips();
    
    // Adicionar funcionalidade de compartilhamento
    addShareFunctionality();
});

function addTooltips() {
    const tooltips = {
        'angleSlider': 'Ajuste o ângulo de inclinação da cabeça para ver o impacto na força exercida sobre o pescoço',
        'forceBar': 'Esta barra mostra visualmente a força exercida sobre as vértebras cervicais',
        'riskLevel': 'O nível de risco é baseado na força calculada e estudos sobre lesões cervicais'
    };

    Object.entries(tooltips).forEach(([id, text]) => {
        const element = document.getElementById(id);
        if (element) {
            element.title = text;
        }
    });
}

function addShareFunctionality() {
    // Adicionar botão de compartilhamento (opcional)
    const shareButton = document.createElement('button');
    shareButton.textContent = '📤 Compartilhar Resultado';
    shareButton.className = 'share-btn';
    shareButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 10px 20px;
        background: #4CAF50;
        color: white;
        border: none;
        border-radius: 25px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        font-size: 14px;
        transition: all 0.3s ease;
    `;
    
    shareButton.addEventListener('click', () => {
        const angle = document.getElementById('angleSlider').value;
        const force = document.getElementById('neckForce').textContent;
        const text = `Testei minha postura no Simulador de Impacto no Pescoço! Com ${angle}° de inclinação, meu pescoço suporta ${force} de força. Teste você também!`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Simulador de Impacto no Pescoço',
                text: text,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(text + ' ' + window.location.href);
            alert('Resultado copiado para a área de transferência!');
        }
    });
    
    document.body.appendChild(shareButton);
}

