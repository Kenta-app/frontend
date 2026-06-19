export const COMMENTS = {
    '1': [
        {
            id: 'c1',
            author: 'María González',
            initials: 'MG',
            time: { value: 15, unit: 'minutes' },
            body:
                'Gracias por verificar esto. Es importante no creer todo lo que vemos en redes. Casi me engañan con esta noticia, pero el análisis aquí demuestra claramente que es falsa.',
            likes: 12,
        },
        {
            id: 'c2',
            author: 'Juan Ramírez',
            initials: 'JR',
            time: { value: 45, unit: 'minutes' },
            body:
                '¿Pero cómo es que esto llega a viralizarse si es claramente falso? Necesitamos más educación sobre verificación de hechos en las escuelas.',
            likes: 8,
        },
        {
            id: 'c3',
            author: 'Sofía Pérez',
            initials: 'SP',
            time: { value: 1, unit: 'hour' },
            body:
                'Excelente herramienta de análisis. Me ayuda mucho a entender qué noticias son confiables cuando participo en discusiones sobre política.',
            likes: 24,
        },
        {
            id: 'c4',
            author: 'Carlos Rivera',
            initials: 'CR',
            time: { value: 1, unit: 'hour' },
            body:
                'Una pregunta: ¿cómo pueden estar seguros al 87% de que es falsa? ¿Cuál es la metodología detrás del análisis?',
            likes: 3,
        },
    ],
};

export const DEFAULT_COMMENTS = COMMENTS['1'];
