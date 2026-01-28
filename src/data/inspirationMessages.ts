// Günün İlhamı Mesajları
// Kategorili ve ruh haline göre özelleştirilmiş

export type MoodType = 'happy' | 'sad' | 'neutral' | 'excited' | 'anxious' | 'grateful' | 'tired';

export type InspirationCategory = 'motivation' | 'gratitude' | 'growth' | 'peace' | 'courage' | 'love' | 'dreams';

export interface InspirationMessage {
  id: string;
  text: string;
  textEn?: string;
  textEs?: string;
  author?: string;
  category: InspirationCategory;
  mood?: MoodType[]; // Bu mesaj hangi ruh hallerine uygun
  emoji: string;
}

export const inspirationMessages: InspirationMessage[] = [
  // Motivasyon Mesajları
  {
    id: 'mot_001',
    text: 'Bugün yaptığın küçük adımlar, yarının büyük başarılarının temeli.',
    textEn: 'The small steps you take today are the foundation of tomorrow\'s great successes.',
    textEs: 'Los pequeños pasos que das hoy son la base de los grandes éxitos de mañana.',
    category: 'motivation',
    mood: ['neutral', 'tired'],
    emoji: '🌟'
  },
  {
    id: 'mot_002',
    text: 'Her yeni gün, yeni bir başlangıç yapma fırsatıdır. Bugün neyi farklı yapacaksın?',
    textEn: 'Every new day is an opportunity to make a fresh start. What will you do differently today?',
    textEs: 'Cada nuevo día es una oportunidad para hacer un nuevo comienzo. ¿Qué harás diferente hoy?',
    category: 'motivation',
    mood: ['neutral', 'anxious'],
    emoji: '🌅'
  },
  {
    id: 'mot_003',
    text: 'Başarı, küçük çabaların günlük tekrarının toplamıdır.',
    textEn: 'Success is the sum of small efforts repeated daily.',
    textEs: 'El éxito es la suma de pequeños esfuerzos repetidos diariamente.',
    category: 'motivation',
    mood: ['neutral', 'tired'],
    emoji: '💪'
  },
  {
    id: 'mot_004',
    text: 'Hayallerine doğru atılan her adım, seni daha güçlü kılar.',
    textEn: 'Every step you take toward your dreams makes you stronger.',
    textEs: 'Cada paso que das hacia tus sueños te hace más fuerte.',
    category: 'motivation',
    mood: ['excited', 'happy'],
    emoji: '🚀'
  },
  {
    id: 'mot_005',
    text: 'Bugün kendine bir hediye ver: ilerleme. Ne kadar küçük olursa olsun.',
    textEn: 'Give yourself a gift today: progress. No matter how small.',
    textEs: 'Date un regalo hoy: progreso. No importa cuán pequeño sea.',
    category: 'motivation',
    mood: ['neutral', 'tired'],
    emoji: '🎁'
  },

  // Minnettarlık Mesajları
  {
    id: 'grt_001',
    text: 'Bugün için minnettarım. Şu an buradayım, nefes alıyorum ve büyüyorum.',
    textEn: 'I am grateful for today. I am here now, breathing and growing.',
    textEs: 'Estoy agradecido por hoy. Estoy aquí ahora, respirando y creciendo.',
    category: 'gratitude',
    mood: ['grateful', 'happy', 'neutral'],
    emoji: '🙏'
  },
  {
    id: 'grt_002',
    text: 'Hayatındaki küçük mucizeler için durakla ve teşekkür et.',
    textEn: 'Pause and give thanks for the little miracles in your life.',
    textEs: 'Detente y da gracias por los pequeños milagros en tu vida.',
    category: 'gratitude',
    mood: ['grateful', 'happy', 'neutral'],
    emoji: '✨'
  },
  {
    id: 'grt_003',
    text: 'Minnettarlık, sıradan anları sihirli hale getirir.',
    textEn: 'Gratitude turns ordinary moments into magical ones.',
    textEs: 'La gratitud convierte los momentos ordinarios en mágicos.',
    category: 'gratitude',
    mood: ['grateful', 'neutral'],
    emoji: '💫'
  },
  {
    id: 'grt_004',
    text: 'Bugün neye sahip olduğunu gör, neyin eksik olduğunu değil.',
    textEn: 'See what you have today, not what you lack.',
    textEs: 'Ve lo que tienes hoy, no lo que te falta.',
    category: 'gratitude',
    mood: ['sad', 'anxious', 'grateful'],
    emoji: '🌸'
  },
  {
    id: 'grt_005',
    text: 'Şükretmek, bolluk çekmenin en güçlü yoludur.',
    textEn: 'Gratitude is the most powerful way to attract abundance.',
    textEs: 'La gratitud es la forma más poderosa de atraer abundancia.',
    category: 'gratitude',
    mood: ['grateful', 'happy'],
    emoji: '🌺'
  },

  // Kişisel Gelişim
  {
    id: 'grw_001',
    text: 'Dünkü senin rakibin değil, öğretmenin. Her gün biraz daha iyi olmak için büyü.',
    textEn: 'Yesterday\'s you is not your competitor, but your teacher. Grow to be a little better every day.',
    textEs: 'El tú de ayer no es tu competidor, sino tu maestro. Crece para ser un poco mejor cada día.',
    category: 'growth',
    mood: ['neutral', 'anxious'],
    emoji: '🌱'
  },
  {
    id: 'grw_002',
    text: 'Değişim acı verebilir, ama geride kalmak daha acı verir. Bugün bir adım at.',
    textEn: 'Change can be painful, but staying behind hurts more. Take a step today.',
    textEs: 'El cambio puede ser doloroso, pero quedarse atrás duele más. Da un paso hoy.',
    category: 'growth',
    mood: ['anxious', 'sad', 'neutral'],
    emoji: '🦋'
  },
  {
    id: 'grw_003',
    text: 'En büyük gelişim, konfor alanının dışında başlar. Cesaretini topla!',
    textEn: 'The greatest growth begins outside your comfort zone. Gather your courage!',
    textEs: 'El mayor crecimiento comienza fuera de tu zona de confort. ¡Reúne tu coraje!',
    category: 'growth',
    mood: ['anxious', 'excited'],
    emoji: '🌟'
  },
  {
    id: 'grw_004',
    text: 'Hatalar, büyümenin merdiven basamaklarıdır. Bugün bir şey öğrendin mi?',
    textEn: 'Mistakes are the steps of growth. Did you learn something today?',
    textEs: 'Los errores son los escalones del crecimiento. ¿Aprendiste algo hoy?',
    category: 'growth',
    mood: ['sad', 'anxious', 'neutral'],
    emoji: '📚'
  },
  {
    id: 'grw_005',
    text: 'Kendine yatırım yaptığın her an, geleceğine hediye veriyorsun.',
    textEn: 'Every moment you invest in yourself is a gift to your future.',
    textEs: 'Cada momento que inviertes en ti mismo es un regalo para tu futuro.',
    category: 'growth',
    mood: ['neutral', 'excited', 'happy'],
    emoji: '💎'
  },

  // İç Huzur
  {
    id: 'pea_001',
    text: 'Derin bir nefes al. Şu an, şu anda ol. Her şey yolunda.',
    textEn: 'Take a deep breath. Be here, be now. Everything is okay.',
    textEs: 'Respira profundamente. Está aquí, está ahora. Todo está bien.',
    category: 'peace',
    mood: ['anxious', 'tired', 'sad'],
    emoji: '🕊️'
  },
  {
    id: 'pea_002',
    text: 'Huzur, dışarıda aranmaz, içeride inşa edilir.',
    textEn: 'Peace is not sought outside, it is built within.',
    textEs: 'La paz no se busca afuera, se construye dentro.',
    category: 'peace',
    mood: ['anxious', 'neutral'],
    emoji: '🧘'
  },
  {
    id: 'pea_003',
    text: 'Bugün sadece bu ana odaklan. Geçmiş geride, gelecek henüz gelmedi.',
    textEn: 'Focus only on this moment today. The past is behind, the future hasn\'t come yet.',
    textEs: 'Enfócate solo en este momento hoy. El pasado está atrás, el futuro aún no ha llegado.',
    category: 'peace',
    mood: ['anxious', 'sad'],
    emoji: '🌿'
  },
  {
    id: 'pea_004',
    text: 'Sakinlik, fırtınanın yokluğu değil, fırtına içinde huzur bulabilmektir.',
    textEn: 'Calmness is not the absence of the storm, but finding peace within it.',
    textEs: 'La calma no es la ausencia de la tormenta, sino encontrar paz dentro de ella.',
    category: 'peace',
    mood: ['anxious', 'tired'],
    emoji: '☮️'
  },
  {
    id: 'pea_005',
    text: 'İçsel huzurun için, dışsal kaostan bağımsız ol.',
    textEn: 'For your inner peace, be independent of external chaos.',
    textEs: 'Para tu paz interior, sé independiente del caos externo.',
    category: 'peace',
    mood: ['anxious', 'sad', 'neutral'],
    emoji: '🌊'
  },

  // Cesaret
  {
    id: 'cur_001',
    text: 'Cesaret, korkunun olmaması değil, korkuya rağmen ilerlemeye devam etmektir.',
    textEn: 'Courage is not the absence of fear, but continuing to move forward despite it.',
    textEs: 'El coraje no es la ausencia del miedo, sino seguir avanzando a pesar de él.',
    category: 'courage',
    mood: ['anxious', 'sad'],
    emoji: '🦁'
  },
  {
    id: 'cur_002',
    text: 'Bugün kendine inan. Sen düşündüğünden çok daha güçlüsün.',
    textEn: 'Believe in yourself today. You are much stronger than you think.',
    textEs: 'Cree en ti mismo hoy. Eres mucho más fuerte de lo que piensas.',
    category: 'courage',
    mood: ['anxious', 'sad', 'neutral'],
    emoji: '💪'
  },
  {
    id: 'cur_003',
    text: 'Büyük hayaller, büyük cesaret ister. Bugün hangi hayaline adım atacaksın?',
    textEn: 'Big dreams require great courage. Which dream will you step toward today?',
    textEs: 'Los grandes sueños requieren gran coraje. ¿Hacia qué sueño darás un paso hoy?',
    category: 'courage',
    mood: ['neutral', 'excited', 'anxious'],
    emoji: '🎯'
  },
  {
    id: 'cur_004',
    text: 'Korkularının karşısında durduğun her an, içindeki kahramanı beslersin.',
    textEn: 'Every moment you stand against your fears, you nourish the hero within.',
    textEs: 'Cada momento que te enfrentas a tus miedos, nutres al héroe dentro de ti.',
    category: 'courage',
    mood: ['anxious', 'neutral'],
    emoji: '⚡'
  },
  {
    id: 'cur_005',
    text: 'Senin hikayeni sen yazıyorsun. Bugün hangi sayfayı yazacaksın?',
    textEn: 'You are writing your own story. Which page will you write today?',
    textEs: 'Estás escribiendo tu propia historia. ¿Qué página escribirás hoy?',
    category: 'courage',
    mood: ['neutral', 'excited', 'happy'],
    emoji: '✍️'
  },

  // Sevgi & Öz-Sevgi
  {
    id: 'lov_001',
    text: 'Kendine karşı nazik ol. Sen her gün elinden gelenin en iyisini yapıyorsun.',
    textEn: 'Be kind to yourself. You are doing your best every day.',
    textEs: 'Sé amable contigo mismo. Estás haciendo tu mejor esfuerzo todos los días.',
    category: 'love',
    mood: ['sad', 'anxious', 'tired'],
    emoji: '💕'
  },
  {
    id: 'lov_002',
    text: 'Kendinle barışık olmak, en büyük başarıdır.',
    textEn: 'Being at peace with yourself is the greatest success.',
    textEs: 'Estar en paz contigo mismo es el mayor éxito.',
    category: 'love',
    mood: ['sad', 'neutral', 'grateful'],
    emoji: '🌹'
  },
  {
    id: 'lov_003',
    text: 'Bugün kendine söyle: "Yeterince iyiyim, yeterince değerliyim."',
    textEn: 'Tell yourself today: "I am good enough, I am valuable enough."',
    textEs: 'Dite a ti mismo hoy: "Soy lo suficientemente bueno, soy lo suficientemente valioso."',
    category: 'love',
    mood: ['sad', 'anxious'],
    emoji: '💖'
  },
  {
    id: 'lov_004',
    text: 'Sevgi, önce içeriden başlar. Kendini sev, sonra dünyayı.',
    textEn: 'Love begins from within first. Love yourself, then the world.',
    textEs: 'El amor comienza desde adentro primero. Ámate a ti mismo, luego al mundo.',
    category: 'love',
    mood: ['sad', 'neutral', 'grateful'],
    emoji: '❤️'
  },
  {
    id: 'lov_005',
    text: 'Mükemmel olmana gerek yok, sadece sen olmana. Ve bu harika!',
    textEn: 'You don\'t need to be perfect, just be yourself. And that\'s amazing!',
    textEs: 'No necesitas ser perfecto, solo sé tú mismo. ¡Y eso es increíble!',
    category: 'love',
    mood: ['sad', 'anxious', 'happy'],
    emoji: '🌈'
  },

  // Hayaller & Hedefler
  {
    id: 'drm_001',
    text: 'Hayallerin için bugün ne yaptın? Her küçük adım, büyük rüyalara ulaştırır.',
    textEn: 'What did you do for your dreams today? Every small step leads to big dreams.',
    textEs: '¿Qué hiciste por tus sueños hoy? Cada pequeño paso lleva a grandes sueños.',
    category: 'dreams',
    mood: ['excited', 'happy', 'neutral'],
    emoji: '🌠'
  },
  {
    id: 'drm_002',
    text: 'Büyük hayaller kurmaktan korkma. Sen bunlara layıksın!',
    textEn: 'Don\'t be afraid to dream big. You deserve it!',
    textEs: 'No tengas miedo de soñar en grande. ¡Te lo mereces!',
    category: 'dreams',
    mood: ['excited', 'happy', 'anxious'],
    emoji: '✨'
  },
  {
    id: 'drm_003',
    text: 'Hedeflerine giden yolda, her gün biraz daha yaklaşıyorsun.',
    textEn: 'On the path to your goals, you\'re getting closer every day.',
    textEs: 'En el camino hacia tus metas, te acercas cada día un poco más.',
    category: 'dreams',
    mood: ['neutral', 'excited'],
    emoji: '🎯'
  },
  {
    id: 'drm_004',
    text: 'Rüyaların gerçek olabilir. İlk adım: onlara inanmak.',
    textEn: 'Your dreams can come true. The first step: believe in them.',
    textEs: 'Tus sueños pueden hacerse realidad. El primer paso: creer en ellos.',
    category: 'dreams',
    mood: ['excited', 'happy', 'neutral'],
    emoji: '🌟'
  },
  {
    id: 'drm_005',
    text: 'Bugün bir hayalini kağıda dök. İlk adımı atmış olursun!',
    textEn: 'Put one of your dreams on paper today. You\'ll have taken the first step!',
    textEs: 'Pon uno de tus sueños en papel hoy. ¡Habrás dado el primer paso!',
    category: 'dreams',
    mood: ['excited', 'neutral', 'happy'],
    emoji: '📝'
  },

  // Mutluluk İçin Özel
  {
    id: 'hap_001',
    text: 'Bu mutluluğu içine çek ve bugüne yay. Sen harikasın!',
    textEn: 'Take this happiness in and spread it throughout today. You are amazing!',
    textEs: 'Toma esta felicidad y extiéndela a lo largo de hoy. ¡Eres increíble!',
    category: 'motivation',
    mood: ['happy', 'excited', 'grateful'],
    emoji: '🎉'
  },
  {
    id: 'hap_002',
    text: 'Mutluluğun bu enerjisini dünyaya saç. Pozitiflik bulaşıcıdır!',
    textEn: 'Spread this energy of happiness to the world. Positivity is contagious!',
    textEs: 'Extiende esta energía de felicidad al mundo. ¡La positividad es contagiosa!',
    category: 'love',
    mood: ['happy', 'excited'],
    emoji: '☀️'
  },
  {
    id: 'hap_003',
    text: 'Bu anı yaşa, bu mutluluğu hisset. Bugün senin günün!',
    textEn: 'Live this moment, feel this happiness. Today is your day!',
    textEs: 'Vive este momento, siente esta felicidad. ¡Hoy es tu día!',
    category: 'gratitude',
    mood: ['happy', 'excited'],
    emoji: '🌟'
  },

  // Üzgün Haller İçin Özel
  {
    id: 'sad_001',
    text: 'Bu da geçecek. Fırtınadan sonra her zaman gökkuşağı çıkar.',
    textEn: 'This too shall pass. After the storm, there is always a rainbow.',
    textEs: 'Esto también pasará. Después de la tormenta, siempre hay un arcoíris.',
    category: 'courage',
    mood: ['sad', 'anxious'],
    emoji: '🌈'
  },
  {
    id: 'sad_002',
    text: 'Üzgün olmana izin ver. Duygular geçicidir, ama sen güçlüsün.',
    textEn: 'Allow yourself to be sad. Emotions are temporary, but you are strong.',
    textEs: 'Permítete estar triste. Las emociones son temporales, pero eres fuerte.',
    category: 'love',
    mood: ['sad'],
    emoji: '🤗'
  },
  {
    id: 'sad_003',
    text: 'Bugün zor bir gün olabilir, ama yarın yeni umutlar getirecek.',
    textEn: 'Today may be a difficult day, but tomorrow will bring new hopes.',
    textEs: 'Hoy puede ser un día difícil, pero mañana traerá nuevas esperanzas.',
    category: 'peace',
    mood: ['sad', 'tired'],
    emoji: '🌙'
  },
];

// Ruh haline göre mesaj seçme fonksiyonu
export const getInspirationByMood = (mood?: MoodType, language?: string): InspirationMessage => {
  if (!mood || mood === 'neutral') {
    // Neutral veya ruh hali yoksa, rastgele genel bir mesaj
    const neutralMessages = inspirationMessages.filter(
      m => !m.mood || m.mood.includes('neutral')
    );
    const selected = neutralMessages[Math.floor(Math.random() * neutralMessages.length)];
    return getLocalizedMessage(selected, language);
  }

  // Ruh haline uygun mesajlar
  const matchingMessages = inspirationMessages.filter(
    m => m.mood && m.mood.includes(mood)
  );

  if (matchingMessages.length > 0) {
    const selected = matchingMessages[Math.floor(Math.random() * matchingMessages.length)];
    return getLocalizedMessage(selected, language);
  }

  // Eğer ruh haline uygun mesaj yoksa, neutral mesaj döndür
  return getInspirationByMood('neutral', language);
};

// Dil desteği ile mesaj döndürme
const getLocalizedMessage = (message: InspirationMessage, language?: string): InspirationMessage => {
  if (language === 'es' && message.textEs) {
    return { ...message, text: message.textEs };
  }
  if (language === 'en' && message.textEn) {
    return { ...message, text: message.textEn };
  }
  // Türkçe veya varsayılan
  return message;
};

// Kategoriye göre mesaj seçme
export const getInspirationByCategory = (category: InspirationCategory, language?: string): InspirationMessage => {
  const categoryMessages = inspirationMessages.filter(m => m.category === category);
  const selected = categoryMessages[Math.floor(Math.random() * categoryMessages.length)];
  return getLocalizedMessage(selected, language);
};

// Rastgele mesaj
export const getRandomInspiration = (language?: string): InspirationMessage => {
  const selected = inspirationMessages[Math.floor(Math.random() * inspirationMessages.length)];
  return getLocalizedMessage(selected, language);
};

