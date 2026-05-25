document.addEventListener('DOMContentLoaded', () => {

    // --- FAQ Accordion ---
    const accordions = document.querySelectorAll('.accordion-header, .faq-question');

    accordions.forEach(acc => {
        acc.addEventListener('click', () => {
            acc.parentElement.classList.toggle('active');
            const panel = acc.nextElementSibling;

            if (panel.style.maxHeight) {
                panel.style.maxHeight = null;
            } else {
                panel.style.maxHeight = panel.scrollHeight + "px";
            }
        });
    });

    // --- Modal Logic ---
    // const exitPopup = document.getElementById('exitPopup'); // Removed per User Request

    const contactModal = document.getElementById('contactModal');
    const closeButtons = document.querySelectorAll('.close-popup');
    const popupTriggers = document.querySelectorAll('.popup-trigger, a[href="#contacto"]');

    // Function to open a modal
    const openModal = (modal) => {
        currentStep = 0; // Ensure we start at Step 0
        updateStep();
        modal.classList.add('show');
    };

    // Function to close any modal
    const closeModal = () => {
        document.querySelectorAll('.popup-overlay').forEach(modal => {
            modal.classList.remove('show');
        });
    };

    // Trigger Contact Modal on Buttons
    popupTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // If it's the anchor link to #contacto in the Hero, let it scroll normally first?
            // User requested popup styling for buttons. Let's make "Solicitar..." buttons open modal.
            // The nav "Agendar" also goes to #contacto form section or modal? 
            // Let's hijack the buttons to open the modal for better conversion.
            if (btn.classList.contains('popup-trigger')) {
                e.preventDefault();
                openModal(contactModal);
            }
        });
    });

    // Close buttons
    closeButtons.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Close on click outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('popup-overlay')) {
            closeModal();
        }
    });

    // --- Exit Intent Logic ---
    let exitIntentTriggered = false;

    // --- Multi-Step Form Logic ---
    const multiStepForm = document.getElementById('multiStepForm');
    const formSteps = document.querySelectorAll('.form-step');
    const nextBtn = document.querySelector('.next-btn');
    const backBtn = document.querySelector('.back-btn');
    const submitBtn = document.querySelector('.submit-btn');
    const progressBar = document.querySelector('.progress-bar-fill');

    let currentStep = 0;
    let selectedService = ''; // 'kitchen', 'closet', 'both'

    const getFormFlow = () => {
        const steps = [0]; // Step 0 is always there

        if (selectedService === 'kitchen') {
            steps.push(1, 3, 4);
        } else if (selectedService === 'closet') {
            steps.push(2, 3, 4);
        } else if (selectedService === 'both') {
            steps.push(1, 2, 3, 4);
        } else {
            // Default flow if service not yet selected
            steps.push(1, 2, 3, 4);
        }
        return steps;
    };

    const updateStep = () => {
        const flow = getFormFlow();

        formSteps.forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.dataset.step) === currentStep) {
                step.classList.add('active');
            }
        });

        // Navigation visibility
        backBtn.style.display = currentStep > 0 ? 'flex' : 'none';

        const isLastStep = currentStep === 4;
        nextBtn.style.display = isLastStep ? 'none' : 'flex';
        submitBtn.style.display = isLastStep ? 'flex' : 'none';

        // Progress bar (based on flow position)
        const flowIndex = flow.indexOf(currentStep);
        const progress = (flowIndex / (flow.length - 1)) * 100;
        progressBar.style.width = `${progress}%`;
    };

    const validateStep = (stepNumber) => {
        const activeStep = document.querySelector(`.form-step[data-step="${stepNumber}"]`);
        if (!activeStep) return true;

        const inputs = activeStep.querySelectorAll('input[required], select[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!input.value) {
                isValid = false;
                input.style.borderColor = 'red';
                setTimeout(() => input.style.borderColor = '', 2000);
            }
        });

        // Special check for Step 0 (hidden input)
        if (stepNumber === 0 && !selectedService) {
            isValid = false;
            document.querySelectorAll('.service-option').forEach(opt => {
                opt.style.borderColor = 'red';
                setTimeout(() => opt.style.borderColor = '', 2000);
            });
        }

        return isValid;
    };

    nextBtn.addEventListener('click', () => {
        if (validateStep(currentStep)) {
            const flow = getFormFlow();
            const flowIndex = flow.indexOf(currentStep);
            if (flowIndex < flow.length - 1) {
                currentStep = flow[flowIndex + 1];
                updateStep();
            }
        }
    });

    backBtn.addEventListener('click', () => {
        const flow = getFormFlow();
        const flowIndex = flow.indexOf(currentStep);
        if (flowIndex > 0) {
            currentStep = flow[flowIndex - 1];
            updateStep();
        }
    });

    // --- Service Selection Logic ---
    const serviceOptions = document.querySelectorAll('.service-option');
    const serviceInput = document.getElementById('selectedService');

    serviceOptions.forEach(option => {
        option.addEventListener('click', () => {
            serviceOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            selectedService = option.dataset.service;
            serviceInput.value = selectedService;

            // Auto-advance
            setTimeout(() => {
                const flow = getFormFlow();
                currentStep = flow[1];
                updateStep();
            }, 400);
        });
    });

    // --- Layout Selection Logic (Kitchen & Closet) ---
    const layoutOptions = document.querySelectorAll('.layout-option-large');

    layoutOptions.forEach(option => {
        option.addEventListener('click', () => {
            const step = option.closest('.form-step');
            step.querySelectorAll('.layout-option-large').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');

            const hiddenInput = step.querySelector('input[type="hidden"]');
            if (hiddenInput) hiddenInput.value = option.dataset.value;

            // Auto-advance
            setTimeout(() => {
                const flow = getFormFlow();
                const flowIndex = flow.indexOf(currentStep);
                if (flowIndex < flow.length - 1) {
                    currentStep = flow[flowIndex + 1];
                    updateStep();
                }
            }, 400);
        });
    });

    // --- InsForge Integration ---
    const API_BASE_URL = 'https://tkpv97yh.eu-central.insforge.app';
    const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MjAzNzB9.2skCP3BNPeWV5nObZSrjWVxXRrnQGN-QqWnB4FmsWnk';

    window.insforgeClient = null;
    const initInsForge = () => {
        try {
            if (window.insforge) {
                window.insforgeClient = window.insforge.createClient({ baseUrl: API_BASE_URL, anonKey: ANON_KEY });
                console.log('InsForge: Cliente inicializado correctamente');
                return true;
            } else {
                console.warn('InsForge SDK no encontrado en window.insforge');
                return false;
            }
        } catch (err) {
            console.error('InsForge: Error de inicialización', err);
            return false;
        }
    };

    // Initial attempt
    initInsForge();

    // Connection Health Check
    (async () => {
        if (initInsForge()) {
            console.log('InsForge Health Check: Testing connection to landing_leads...');
            const { data, error } = await window.insforgeClient.database
                .from('landing_leads')
                .select('id')
                .limit(1);

            if (error) {
                console.error('InsForge Health Check FAILED:', error);
            } else {
                console.log('InsForge Health Check PASSED: Connection stable.');
            }
        }
    })();

    // Form Submission
    multiStepForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

        const formData = new FormData(multiStepForm);
        const lead = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            project_type: formData.get('service'),
            layout: formData.get('kitchen_layout') || formData.get('closet_layout') || 'No especificado',
            area: formData.get('area'),
            property_type: formData.get('property_type'),
            message: formData.get('message'),
            source: 'Landing Page'
        };

        // Prepare Webhook Payload with separated fields for n8n and Edge Function
        const webhookPayload = {
            owner_email: 'hola@espaciococinas.cl',
            user_email: lead.email,
            lead_name: lead.name,
            lead_phone: lead.phone,
            project_type: lead.project_type,
            layout: lead.layout,
            area: lead.area,
            property_type: lead.property_type,
            message: lead.message,
            project_details: `Servicio: ${lead.project_type}. Distribución: ${lead.layout}. Área: ${lead.area}m2. Vivienda: ${lead.property_type}. Mensaje: ${lead.message}`, // Kept for backward compatibility with email edge function
            request_date: new Date().toLocaleString(),
            source: lead.source
        };

        console.log('Lead data prepared for insertion:', lead);

        try {
            // 1. Send to n8n Webhook (Primary Automation, JSON Format)
            const N8N_WEBHOOK_URL = 'https://primary-production-1039.up.railway.app/webhook/9146e083-c7c3-4445-bcc3-9ead86cf28c7';
            console.log('Sending lead to n8n webhook (JSON)...');

            fetch(N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(webhookPayload)
            }).then(resp => {
                if (resp.ok) console.log('n8n Webhook: Solicitud JSON recibida correctamente');
                else console.error('n8n Webhook: Error en la respuesta', resp.status);
            }).catch(err => console.error('n8n Webhook: Error de red', err));

            // Ensure client is ready
            if (!window.insforgeClient) {
                console.log('Attempting to re-initialize InsForge client...');
                initInsForge();
            }

            // 2. Save to InsForge (Database - Backup)
            if (window.insforgeClient) {
                console.log('Sending lead to InsForge database...');
                const { data, error } = await window.insforgeClient.database
                    .from('landing_leads')
                    .insert([lead]);

                if (error) {
                    console.error('Error in landing_leads insert:', error);
                    // Critical fallback to original leads table
                    const { error: fallbackError } = await window.insforgeClient.database.from('leads').insert([{
                        name: lead.name,
                        email: lead.email,
                        phone: lead.phone,
                        project_description: webhookPayload.project_details
                    }]);
                    if (fallbackError) console.error('Fallback insert also failed:', fallbackError);
                    else console.log('Lead saved to fallback leads table.');
                } else {
                    console.log('Lead saved successfully to landing_leads:', data);
                }
            } else {
                console.error('InsForge client not available. Saving to LocalStorage.');
                const localLeads = JSON.parse(localStorage.getItem('mm_leads')) || [];
                localLeads.push({ ...lead, id: Date.now() });
                localStorage.setItem('mm_leads', JSON.stringify(localLeads));
            }

            // 2. Send to InsForge Edge Function (Email Notifications)
            try {
                if (window.insforgeClient) {
                    const { data: funcData, error: funcError } = await window.insforgeClient.functions.invoke('send-lead-email', {
                        body: webhookPayload
                    });
                    if (funcError) console.error('InsForge Function error:', funcError);
                    else console.log('Email sent successfully via InsForge');
                }
            } catch (funcErr) {
                console.error('Error invoking InsForge function:', funcErr);
                // We don't block the user if only the notification fails
            }

            if (soundEmailSent) {
                soundEmailSent.currentTime = 0;
                soundEmailSent.play().catch(e => console.log('Audio play failed:', e));
            }

            // Show Success Modal
            closeModal();
            document.getElementById('successModal').classList.add('show');

            multiStepForm.reset();
            currentStep = 0;
            updateStep();
        } catch (err) {
            console.error('Error al enviar lead:', err);
            alert('Hubo un error al enviar su solicitud. Por favor, inténtelo de nuevo más tarde.');
        } finally {
            submitBtn.innerHTML = 'Enviar Solicitud';
        }
    });

    // document.addEventListener('mouseleave', onMouseOut); // Removed per User Request


    // Optional: Reset localstorage for testing if needed
    // localStorage.removeItem('popupShown');

    // --- Smooth Scroll for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            // Only scroll if it's not a popup trigger
            if (!this.classList.contains('popup-trigger')) {
                e.preventDefault();
                document.querySelector(this.getAttribute('href')).scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- File Upload Logic ---
    const fileInput = document.getElementById('fileUpload');
    const fileNameSpan = document.getElementById('fileName');

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const fileName = e.target.files[0] ? e.target.files[0].name : "Subir Archivo (PDF, JPG, PNG)";
            if (fileNameSpan) fileNameSpan.textContent = fileName;
        });
    }
    // --- Hero 3D Parallax Effect ---
    const hero = document.querySelector('.hero');
    const heroContent = document.querySelector('.hero-content');

    if (hero && heroContent) {
        window.addEventListener('scroll', () => {
            const scrollPos = window.pageYOffset;
            const heroHeight = hero.offsetHeight;

            // Only apply if the hero is visible
            if (scrollPos <= heroHeight) {
                // Subtle 3D movement: move up slightly slower than scroll, push back in Z-space, and rotate slightly
                const yOffset = scrollPos * 0.4; // Parallax speed
                const zOffset = (scrollPos / heroHeight) * -150; // Push back up to 150px
                const rotation = (scrollPos / heroHeight) * 5; // Rotate up to 5 degrees

                heroContent.style.transform = `translate3d(0, ${yOffset}px, ${zOffset}px) rotateX(${rotation}deg)`;
                heroContent.style.opacity = 1 - (scrollPos / (heroHeight * 0.8)); // Fade out as it scrolls
            }
        });
    }

    // --- Dynamic Testimonial Bubbles Logic ---
    const testimonials = [
        { name: "Luis Valenzuela", text: "Muy eficiente, el personal de muy buena disposición, totalmente recomendable.", avatar: "https://randomuser.me/api/portraits/men/1.jpg" },
        { name: "Raul Gutierrez", text: "Muy buenos trabajos y excelente personal. Agradezco el trabajo en mi casa, quedó excelente.", avatar: "https://randomuser.me/api/portraits/men/2.jpg" },
        { name: "Miguel Almeyda", text: "Realizar nuestra cocina con ESPACIO fue la mejor decisión... una empresa seria y recomendable.", avatar: "https://randomuser.me/api/portraits/men/3.jpg" },
        { name: "Angélica Nuñez", text: "Haber optado por esta opción fue muy favorable, cumplió completamente con las expectativas.", avatar: "https://randomuser.me/api/portraits/women/1.jpg" },
        { name: "Felipe Seron", text: "Quedé muy conforme y feliz, profesionales serios, dedicados y muy prolijos...", avatar: "https://randomuser.me/api/portraits/men/4.jpg" },
        { name: "Maria Jose", text: "El diseño de mi closet quedó increíble, aprovecharon cada centímetro. Felices con el resultado.", avatar: "https://randomuser.me/api/portraits/women/2.jpg" },
        { name: "Carlos Mendez", text: "Puntuales y muy profesionales. La instalación fue impecable y el acabado es de lujo.", avatar: "https://randomuser.me/api/portraits/men/5.jpg" },
        { name: "Elena Rivas", text: "Buscábamos algo exclusivo y lo encontramos con ellos. Superaron lo que imaginamos.", avatar: "https://randomuser.me/api/portraits/women/3.jpg" },
        { name: "Roberto Diaz", text: "Excelente relación calidad-precio para muebles a medida. Muy recomendados en Viña.", avatar: "https://randomuser.me/api/portraits/men/6.jpg" },
        { name: "Patricia L.", text: "Me encantó la atención personalizada. Entendieron mi estilo desde la primera reunión.", avatar: "https://randomuser.me/api/portraits/women/4.jpg" },
        { name: "Juan Pablo", text: "Responsables y detallistas. Se nota que usan materiales de primera. Mi cocina parece de revista.", avatar: "https://randomuser.me/api/portraits/men/7.jpg" },
        { name: "Sofia Baeza", text: "Un agrado trabajar con gente tan dedicada. Cumplieron los plazos y todo el proceso fue transparente.", avatar: "https://randomuser.me/api/portraits/women/5.jpg" },
        { name: "Diego Saavedra", text: "El equipo de instalación es muy limpio y ordenado. El mueble del living quedó perfecto.", avatar: "https://randomuser.me/api/portraits/men/8.jpg" },
        { name: "Valentina G.", text: "Totalmente satisfechos. Los mejores closets que hemos tenido, super funcionales y bellos.", avatar: "https://randomuser.me/api/portraits/women/6.jpg" },
        { name: "Andres Holzer", text: "Gran experiencia. Los recomendé a toda mi familia. Si buscas calidad, son ellos.", avatar: "https://randomuser.me/api/portraits/men/9.jpg" }
    ];

    const bubblesOverlay = document.getElementById('bubblesOverlay');
    let testimonialIndex = 0;
    const occupiedZones = new Set();

    // Define 9 potential zones (3x3 grid) to avoid overlaps
    const zones = [
        { top: 10, left: 10 }, { top: 10, left: 40 }, { top: 10, left: 70 },
        { top: 35, left: 15 }, { top: 35, left: 45 }, { top: 35, left: 75 },
        { top: 60, left: 10 }, { top: 60, left: 40 }, { top: 60, left: 70 }
    ];

    const createBubble = (testimonial) => {
        if (!bubblesOverlay) return;

        // Find available zones
        const availableIndexes = zones
            .map((_, i) => i)
            .filter(i => !occupiedZones.has(i));

        if (availableIndexes.length === 0) return;

        // Pick a random available zone
        const zoneIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
        occupiedZones.add(zoneIndex);

        const zone = zones[zoneIndex];
        const bubble = document.createElement('div');
        bubble.className = 'testimonial-bubble active';

        // Add a small random jitter to the zone center
        const topJitter = (Math.random() * 10) - 5;
        const leftJitter = (Math.random() * 10) - 5;

        bubble.style.top = `${zone.top + topJitter}%`;
        bubble.style.left = `${zone.left + leftJitter}%`;

        bubble.innerHTML = `
            <div class="bubble-header">
                <img src="${testimonial.avatar}" alt="${testimonial.name}" class="bubble-avatar">
                <div class="bubble-info">
                    <strong>${testimonial.name}</strong>
                    <div class="bubble-stars">★★★★★</div>
                </div>
            </div>
            <p>"${testimonial.text}"</p>
        `;

        bubblesOverlay.appendChild(bubble);

        // Remove after animation (8s per CSS)
        setTimeout(() => {
            bubble.classList.remove('active');
            setTimeout(() => {
                bubble.remove();
                occupiedZones.delete(zoneIndex);
            }, 1000); // 1s buffer for exit animation
        }, 7000); // Start exit slightly earlier
    };

    const spawnSequence = () => {
        if (!bubblesOverlay) return;

        createBubble(testimonials[testimonialIndex]);
        testimonialIndex = (testimonialIndex + 1) % testimonials.length;

        // Spawn next bubble every 4 seconds for overlap/flow
        setTimeout(spawnSequence, 4000);
    };

    // Start the sequence if the container exists
    if (bubblesOverlay) {
        spawnSequence();
    }


    /* --- Roadmap Interaction & Animation --- */
    const roadmapSection = document.querySelector('.process-section');
    const roadmapPath = document.querySelector('.roadmap-path-progress');

    if (roadmapSection && roadmapPath) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    roadmapPath.style.strokeDashoffset = '0';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        observer.observe(roadmapSection);
    }

    document.querySelectorAll('.roadmap-step').forEach(step => {
        step.addEventListener('click', function () {
            // Toggle active class
            const isActive = this.classList.contains('active');

            // Close others
            document.querySelectorAll('.roadmap-step').forEach(s => s.classList.remove('active'));

            // Toggle current
            if (!isActive) {
                this.classList.add('active');
            }
        });
    });

    /* --- Agent Chat Widget Logic (Glassmorphism) --- */
    const agentTrigger = document.getElementById('agentTrigger');
    const chatWindow = document.getElementById('chatWindow');
    const closeChatBtn = document.getElementById('closeChatBtn');
    const chatBody = document.getElementById('chatBody');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');
    const notificationBadge = document.getElementById('notificationBadge');

    // Sounds
    const soundOpen = document.getElementById('soundOpenChat');
    const soundClose = document.getElementById('soundCloseChat');
    const soundMessage = document.getElementById('soundMessage');
    const soundEmailSent = document.getElementById('soundEmailSent');

    let hasOpenedChat = false;

    // Toggle Chat
    function toggleChat() {
        if (!chatWindow) return;
        const isOpen = chatWindow.classList.toggle('open');

        if (isOpen) {
            if (soundOpen) {
                soundOpen.currentTime = 0;
                soundOpen.play().catch(e => console.log('Audio play failed:', e));
            }

            // Hide badge
            if (notificationBadge) notificationBadge.style.display = 'none';

            // Simulate incoming message if first time
            if (!hasOpenedChat) {
                hasOpenedChat = true;
                setTimeout(() => {
                    addMessage('agent-message', '¡Hola! 👋 Bienvenido a Espacio Closet y Cocina. ¿En qué podemos ayudarte hoy?');
                    if (soundMessage) {
                        soundMessage.currentTime = 0;
                        soundMessage.play().catch(e => console.log('Audio play failed:', e));
                    }
                }, 1000);
            }
        } else {
            if (soundClose) {
                soundClose.currentTime = 0;
                soundClose.play().catch(e => console.log('Audio play failed:', e));
            }
        }
    }

    const expandChatBtn = document.getElementById('expandChatBtn');

    function toggleExpand() {
        if (!chatWindow) return;
        const isExpanded = chatWindow.classList.toggle('expanded');
        if (expandChatBtn) {
            const icon = expandChatBtn.querySelector('i');
            if (icon) {
                icon.className = isExpanded ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
            }
        }
    }

    if (agentTrigger) agentTrigger.addEventListener('click', toggleChat);
    if (closeChatBtn) closeChatBtn.addEventListener('click', toggleChat);
    if (expandChatBtn) expandChatBtn.addEventListener('click', toggleExpand);

    // --- AI Integration (Gemini) ---
    const GEMINI_API_KEY = 'AIzaSyCEaI1HxCqb0XK4UO5r40h5gsI1P9LtLyw';

    // Dynamic import for Gemini SDK (avoids blocking main thread)
    let genaiClient = null;
    import('https://esm.sh/@google/genai@latest').then(module => {
        genaiClient = new module.GoogleGenAI({ apiKey: GEMINI_API_KEY });
        console.log("Gemini AI SDK cargado correctamente.");
    }).catch(err => console.error("Error cargando Gemini SDK", err));

    // --- AI System Prompt & Knowledge Base ---
    const SYSTEM_PROMPT = `Eres el Asistente Inteligente de "Espacio Closet y Cocina".
Tu misión es dar respuestas ULTRA CORTAS y directas, como en un chat de WhatsApp. 

CONOCIMIENTO CLAVE:
1. Proveedores: HBT y DPH (herrajes), Maderas Fasco y Mundo Mármol (superficies).
2. Materiales: Cuarzo (Sugar, Artic, Iron, Moka, Carrara), Granito, Mármol, Melamina (Vesto/Masisa, +700 colores).
3. Servicios: Cocinas, closets y muebles a medida en Viña del Mar.
4. Horario: Lunes a Viernes, 08:00 - 18:00. Teléfono: +56 9 7941 1472.
5. Agendamiento: Siempre ofrece agendar una asesoría gratuita usando este enlace naranja y subrayado: <a href="#contacto" class="popup-trigger">Agendar Asesoría Gratuita</a>.

REGLAS DE CONVERSACIÓN (ESTRICTAS):
- NUNCA envíes párrafos largos. Separa tus ideas en párrafos cortos (1 o 2 oraciones máximo por párrafo).
- Ve directo al grano. No uses texto de relleno ni introducciones largas.
- SIEMPRE termina tu mensaje con UNA (solo una) pregunta abierta corta para guiar al usuario.
- Si recomiendas agendar, di algo como "Haz clic aquí para agendar: <a href="#contacto" class="popup-trigger">Agendar Asesoría Gratuita</a>".`;

    let chatHistory = [];

    // Format history for Gemini API
    const getGeminiHistory = () => {
        return chatHistory.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));
    };

    // Handle Send (Upgraded with AI)
    async function handleUserSend() {
        if (!chatInput) return;
        const text = chatInput.value.trim();
        if (!text) return;

        // Add User Message
        addMessage('user-message', text);
        chatInput.value = '';
        chatHistory.push({ role: 'user', content: text });

        // Show Typing Indicator
        const typingId = 'typing-' + Date.now();
        addMessage('agent-message', '<i class="fa-solid fa-ellipsis fa-fade"></i>', typingId);

        try {
            if (!genaiClient) throw new Error('AI no disponible o SDK no cargado');

            const response = await genaiClient.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: getGeminiHistory(),
                config: {
                    systemInstruction: SYSTEM_PROMPT,
                    temperature: 0.7,
                }
            });

            const aiResponse = response.text;
            chatHistory.push({ role: 'assistant', content: aiResponse });

            // Remove initial typing indicator
            const initialTypingMsg = document.getElementById(typingId);
            if (initialTypingMsg) {
                initialTypingMsg.remove();
            }

            // Split response by double newlines or single newlines to create separate bubbles
            const messages = aiResponse.split(/\n\s*\n|\n/).filter(msg => msg.trim() !== '');

            // Render each bubble simulating typing speed
            for (let i = 0; i < messages.length; i++) {
                const bubbleText = messages[i].trim();
                const bubbleId = 'bubble-' + Date.now() + '-' + i;

                // Show typing indicator for this bubble
                addMessage('agent-message', '<i class="fa-solid fa-ellipsis fa-fade"></i>', bubbleId);

                // Wait briefly before revealing the text (simulating typing, shorter for smaller bubbles)
                const delay = Math.min(600 + (bubbleText.length * 10), 1500); // Between 600ms and 1.5s
                await new Promise(r => setTimeout(r, delay));

                const bubbleEl = document.getElementById(bubbleId);
                if (bubbleEl) {
                    bubbleEl.innerHTML = `${bubbleText}<span class="message-time">${getCurrentTime()}</span>`;

                    // Re-attach popup triggers if AI suggested the form link
                    const newLinks = bubbleEl.querySelectorAll('.popup-trigger');
                    newLinks.forEach(link => {
                        link.addEventListener('click', (e) => {
                            e.preventDefault();
                            toggleChat(); // Close chat
                            openModal(contactModal); // Open form
                        });
                    });
                }

                // Play sound for each bubble to emphasize WhatsApp style
                if (soundMessage) {
                    soundMessage.currentTime = 0;
                    soundMessage.play().catch(e => console.log('Audio play failed:', e));
                }
            }

        } catch (err) {
            console.error('AI Error:', err);
            const typingMsg = document.getElementById(typingId);
            if (typingMsg) {
                typingMsg.innerHTML = `Lo siento, estoy teniendo dificultades técnicas. Un asesor revisará su mensaje a la brevedad.<span class="message-time">${getCurrentTime()}</span>`;
            }
        }
    }


    if (sendChatBtn) sendChatBtn.addEventListener('click', handleUserSend);
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleUserSend();
        });
    }

    // Add Message to Chat
    function addMessage(type, text, id = null) {
        if (!chatBody) return;
        const msgDiv = document.createElement('div');
        if (id) msgDiv.id = id;
        msgDiv.className = `chat-message ${type}`;
        msgDiv.innerHTML = `${text}<span class="message-time">${getCurrentTime()}</span>`;
        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function getCurrentTime() {
        const now = new Date();
        return now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
    }

    /* --- Form Submission Sound --- */
    const contactForm = document.getElementById('multiStepForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            if (soundEmailSent) {
                soundEmailSent.currentTime = 0;
                soundEmailSent.play().catch(e => console.log('Audio play failed:', e));
            }
        });
    }
});
