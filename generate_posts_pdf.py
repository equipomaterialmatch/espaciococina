import os
import re
from reportlab.lib.pagesizes import LETTER
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

# File paths
INPUT_FILE = '/Users/josebueno/Desktop/Espacio closet y cocina/.claude/social_media_content.md'
OUTPUT_DIR = '/Users/josebueno/Desktop/Espacio closet y cocina/Contenido_Redes_Sociales'

# Create output directory
if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)

# Templates for each pillar (Simple "Mad Libs" style to generate coherent copy)
TEMPLATES = {
    "Pilar 1: Psicología del Espacio": {
        "text": """
**Título:** {hook}

¿Te has sentido así alguna vez?

A menudo, la frustración que sentimos en casa no es por falta de espacio, sino por falta de *diseño inteligente*. Ese rincón que ignoras, ese cajón que no cierra bien, o esa cocina donde te chocas con todo.

En **Espacio closet y cocina**, entendemos que tu entorno define tu estado de ánimo. No diseñamos solo "muebles", diseñamos la experiencia de vivir en ellos. 

Imagina despertar cada mañana y que tu hogar fluya contigo, no en tu contra.

💬 **Cuéntanos:** {question}
👇 **Agenda tu diagnóstico de espacio hoy mismo.**
#DiseñoInterior #ViñaDelMar #ClosetAMedida #CalidadDeVida
""",
        "creative_video": "Plano detalle suave (Slow Motion). Cámara recorriendo el espacio o el material con luz natural. Música tranquila, tipo Lo-Fi o piano. Texto en pantalla minimalista con la pregunta del título.",
        "creative_image": "Foto de alta resolución, estilo editorial/revista. Iluminación cálida. El foco debe estar en la armonía del espacio, no solo en el mueble.",
        "creative_carousel": "Slide 1: La frustración (Foto Bn y negro o desorden). Slide 2-3: La solución de diseño (Planos/Renders). Slide 4: El resultado final (Foto color). Slide 5: Llamado a la acción."
    },
    "Pilar 2: Educación Técnica": {
         "text": """
**Tema:** {hook}

¿Sabías que no todos los materiales son iguales? 🤔

A simple vista pueden parecer lo mismo, pero la diferencia está en los detalles técnicos que (casi) nadie te cuenta.

💡 **El Dato Experto:**
{concept_expansion}

En **Espacio closet y cocina**, usamos estándares de calidad que garantizan durabilidad por años, no meses. Porque "lo barato sale caro", y tu tranquilidad no tiene precio.

✅ Exige calidad. Exige expertos.

#CalidadGarantizada #MueblesDeCocina #DiseñoTecnico #Valparaiso
""",
        "creative_video": "Video explicativo rápido (Reel de 30s). Primer plano mostrando el mecanismo/material. Voz en off explicando el beneficio técnico. Sonido ASMR de cierre o tacto.",
        "creative_image": "Infografía limpia o foto macro del detalle técnico (ej. bisagra, canto, textura). Flechas señalando el punto clave.",
        "creative_carousel": "Slide 1: Título/Mito. Slide 2: La realidad técnica. Slide 3: Comparativa (Nosotros vs Común). Slide 4: Beneficio a largo plazo."
    },
    "Pilar 3: El Proceso Consultivo": {
        "text": """
**{hook}**

Renovar tu hogar no debería ser una pesadilla. 🚫

Muchos clientes llegan a nosotros cansados de maestros que no cumplen o empresas que no escuchan. Nosotros cambiamos las reglas del juego.

✨ **Nuestra Diferencia:**
Desde el primer café hasta el último ajuste, nuestro proceso es **consultivo**. No vendemos, te asesoramos. 

1️⃣ Escuchamos tu idea.
2️⃣ La traducimos a planos reales.
3️⃣ La ejecutamos con perfección.

¿Listo para disfrutar el proceso tanto como el resultado?

📩 **Escríbenos para una visita inicial.**
#ServicioPremium #CocinasSoñadas #RemodelacionSinEstres #Viña
""",
        "creative_video": "Time-lapse del proceso: Reunión -> Diseño 3D -> Instalación. O video tipo 'Vlog' mostrando al equipo trabajando con cuidado.",
        "creative_image": "Foto del equipo interactuando con un cliente (sonriendo) o revisando planos y muestras de materiales. Transmite cercanía y profesionalismo.",
        "creative_carousel": "Slide 1: El problema habitual (Caos). Slide 2: Nuestro método (Orden). Slide 3: Testimonio o resultado. Slide 4: Cómo empezar."
    },
    "Pilar 4: Derribando Objeciones": {
        "text": """
**¿Verdad o Mito?** {hook}

Es una de las dudas más comunes que escuchamos: "{short_hook}".

La verdad es que...
{myth_buster}

En **Espacio closet y cocina** creemos en la transparencia total. Sin letras chicas, sin promesas vacías. Tu inversión merece honestidad y resultados tangibles.

¿Tienes más dudas? Déjalas en los comentarios 👇

#MitosDeco #VerdadOComodidad #ClosetsChile #DiseñoInteligente
""",
        "creative_video": "Formato 'Talking Head' (Alguien del equipo hablando a cámara) respondiendo la duda de forma directa y amable. Subtítulos dinámicos.",
        "creative_image": "Imagen tipo 'Versus' o texto sobre fondo de color sólido elegante. Título grande con la objeción.",
        "creative_carousel": "Slide 1: La Objeción. Slide 2: La Realidad. Slide 3: Ejemplo práctico. Slide 4: Conclusión/Garantía."
    },
    "Pilar 5: Inspiración Visual": {
        "text": """
**Inspiración del Día:** {hook} ✨

Imagina tener este espacio en tu propia casa. 

El diseño no es solo cómo se ve, es cómo se *siente*. Líneas limpias, materiales nobles y una iluminación que crea atmósfera. 😍

Este estilo es perfecto para quienes buscan **{style_keyword}**.

¿Te gustaría replicar este look en tu hogar? Nosotros lo hacemos realidad.
Dale ❤️ si te visualizas aquí.

#InspiracionDeco #KitchenGoals #ClosetGoals #EstiloDeVida
""",
        "creative_video": "Cinematic Reel. Transiciones suaves al ritmo de la música. Paneo lento mostrando el ambiente completo y luego detalles.",
        "creative_image": "Foto 'Hero' (espectacular) del espacio completo. Ángulo amplio, luz perfecta. Estilo Pinterest.",
        "creative_carousel": "Slide 1: Foto general. Slide 2: Detalle de material. Slide 3: Detalle de accesorio. Slide 4: Moodboard de colores."
    },
    "Pilar 6: Prueba Social": {
        "text": """
**{hook}**

No lo decimos nosotros, lo dicen nuestros resultados (y nuestros clientes felices en Viña y Valpo). ⭐️⭐️⭐️⭐️⭐️

Cada proyecto es una historia de transformación. 
📍 Ubicación: **V Región**

Gracias a todos los que confían en **Espacio closet y cocina** para materializar sus sueños. Ser una empresa local nos permite estar cerca, responder rápido y cuidar cada detalle.

¿Quieres ser nuestra próxima historia de éxito?

#ClienteFeliz #Testimonio #ProyectosReales #HechoEnChile
""",
        "creative_video": "Video mostrando el 'Antes y Después' con una transición impactante (chasquido o barrido). O testimonio breve de cliente.",
        "creative_image": "Collage del Antes/Después o foto del cliente feliz en su nueva cocina. O captura de pantalla estilizada de un review.",
        "creative_carousel": "Slide 1: Foto del 'Antes' (Desastre). Slide 2-3: Proceso/Obra. Slide 4: Foto del 'Después' (Joya). Slide 5: Cita del cliente."
    }
}

def clean_text(text):
    return text.strip()

def get_pillar_key(header):
    if "Pilar 1" in header: return "Pilar 1: Psicología del Espacio"
    if "Pilar 2" in header: return "Pilar 2: Educación Técnica"
    if "Pilar 3" in header: return "Pilar 3: El Proceso Consultivo"
    if "Pilar 4" in header: return "Pilar 4: Derribando Objeciones"
    if "Pilar 5" in header: return "Pilar 5: Inspiración Visual"
    if "Pilar 6" in header: return "Pilar 6: Prueba Social"
    return "General"

def generate_pdf(post_id, pillar_name, title, content_type, output_folder):
    filename = f"Post_{post_id}_{title[:30].replace(' ', '_').replace('/', '-')}.pdf"
    filepath = os.path.join(output_folder, filename)
    
    doc = SimpleDocTemplate(filepath, pagesize=LETTER)
    styles = getSampleStyleSheet()
    story = []

    # Title
    story.append(Paragraph(f"Post #{post_id}: {title}", styles['Heading1']))
    story.append(Spacer(1, 12))
    
    # Metadata
    story.append(Paragraph(f"<b>Pilar:</b> {pillar_name}", styles['Normal']))
    story.append(Paragraph(f"<b>Formato Sugerido:</b> {content_type}", styles['Normal']))
    story.append(Spacer(1, 12))
    story.append(Paragraph("-" * 60, styles['Normal']))
    story.append(Spacer(1, 12))

    # Get Template
    template_data = TEMPLATES.get(pillar_name, TEMPLATES["Pilar 1: Psicología del Espacio"]) # Fallback
    
    # Fill Content (Basic "AI" expansion logic)
    # Using the title as the hook
    filled_text = template_data["text"].format(
        hook=title,
        question="¿Qué opinas?",
        concept_expansion="Aquí detallamos técnicamente el beneficio específico mencionado en el título, enfocándonos en la durabilidad y funcionalidad.",
        myth_buster="Es importante desmentir esto con datos reales de nuestra experiencia en obra.",
        short_hook=title,
        style_keyword="exclusividad y confort"
    )
    
    # Render Body Copy
    story.append(Paragraph("<b>📝 TEXTO DEL POST (COPY):</b>", styles['Heading3']))
    story.append(Spacer(1, 6))
    
    # Handle newlines in text for PDF
    for line in filled_text.split('\n'):
        if line.strip():
            story.append(Paragraph(line, styles['Normal']))
        else:
            story.append(Spacer(1, 6))
            
    story.append(Spacer(1, 12))
    story.append(Paragraph("-" * 60, styles['Normal']))
    story.append(Spacer(1, 12))

    # Creative Brief
    story.append(Paragraph("<b>🎨 CREATIVO (Audio/Visual):</b>", styles['Heading3']))
    
    creative_desc = ""
    if "Video" in content_type or "Reel" in content_type:
        creative_desc = template_data["creative_video"]
    elif "Carrusel" in content_type:
        creative_desc = template_data["creative_carousel"]
    else:
        creative_desc = template_data["creative_image"]

    story.append(Paragraph(creative_desc, styles['Normal']))
    
    # Build PDF
    try:
        doc.build(story)
    except Exception as e:
        print(f"Error building PDF {filename}: {e}")

def main():
    with open(INPUT_FILE, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    current_pillar = ""
    post_count = 0
    
    for line in lines:
        line = line.strip()
        
        # Detect Pillar
        if line.startswith("## Pilar"):
            current_pillar = get_pillar_key(line)
            continue
            
        # Detect Post Item (Format: 1. **Type:** Text...)
        # Regex to capture: Number. **Type:** Text
        match = re.match(r'^(\d+)\.\s*\*\*(.*?):\*\*\s*(.*)', line)
        if match:
            post_count += 1
            p_num = match.group(1)
            p_type = match.group(2) # Video, Post, Carousel, etc.
            p_title = match.group(3)
            
            # Create Folder for Post
            # Folder Name: Post_001_Title_Snippet
            safe_title = "".join(x for x in p_title[:20] if x.isalnum() or x in (' ', '_')).strip().replace(" ", "_")
            folder_name = f"Post_{post_count:03d}_{safe_title}"
            post_folder = os.path.join(OUTPUT_DIR, folder_name)
            
            if not os.path.exists(post_folder):
                os.makedirs(post_folder)
            
            # Generate PDF
            generate_pdf(post_count, current_pillar, p_title, p_type, post_folder)
            
            if post_count % 20 == 0:
                print(f"Generated {post_count} posts...")

    print(f"Total posts generated: {post_count}")

if __name__ == "__main__":
    main()
