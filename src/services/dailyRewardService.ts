import { supabase } from '../lib/supabase';
import { generateDailyCardContent } from './geminiService';

export interface DailyReward {
  id: string;
  user_id: string;
  reward_date: string;
  reward_type: 'quote' | 'micro_task' | 'reflection' | 'xp' | 'badge';
  content: string; // JSON string olabilir, parse edilmesi gerekebilir
  title?: string; // AI'dan gelen title
  rarity?: 'common' | 'rare' | 'legendary';
  is_opened: boolean;
  created_at: string;
}

/**
 * Bugünün ödülünü getir veya yoksa oluştur
 */
export const getOrCreateDailyReward = async (
  userId: string,
  userContext?: { mood?: string; lastEntry?: string; streak?: number }
): Promise<DailyReward | null> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // 1. Önce bugünün ödülü var mı kontrol et
    const { data: existingReward, error: fetchError } = await supabase
      .from('daily_rewards')
      .select('*')
      .eq('user_id', userId)
      .eq('reward_date', today)
      .single();

    if (existingReward) {
      // İçeriği parse et (Eğer JSON string ise)
      let parsedContent = existingReward.content;
      let title = '';
      let rarity = 'common';
      
      try {
        const jsonContent = JSON.parse(existingReward.content);
        if (typeof jsonContent === 'object') {
          parsedContent = jsonContent.content;
          title = jsonContent.title;
          rarity = jsonContent.rarity || 'common';
        }
      } catch (e) {
        // Content düz metin ise aynen kalsın
      }

      return {
        ...existingReward,
        content: parsedContent,
        title,
        rarity
      };
    }

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching daily reward:', fetchError);
      // Hata olsa bile (örn: tablo yok), yeni kart üretmeyi dene
      // return null; // Yerine devam et
    }

    // 2. Yoksa Gemini ile yeni ödül üret
    console.log('Generating new daily reward via Gemini...');
    const aiContent = await generateDailyCardContent(
      userContext?.mood,
      userContext?.lastEntry,
      userContext?.streak
    );

    // 3. DB'ye kaydet
    // İçeriği JSON string olarak sakla ki title ve rarity kaybolmasın
    const contentToSave = JSON.stringify({
      content: aiContent.content,
      title: aiContent.title,
      rarity: aiContent.rarity
    });

    const { data: newReward, error: insertError } = await supabase
      .from('daily_rewards')
      .insert({
        user_id: userId,
        reward_date: today,
        reward_type: aiContent.type,
        content: contentToSave,
        is_opened: false
      })
      .select()
      .single();

    if (insertError) {
      // Aynı gün zaten kayıt varsa (race / çift tıklama) mevcut kaydı getir
      if (insertError.code === '23505') {
        const { data: existing } = await supabase
          .from('daily_rewards')
          .select('*')
          .eq('user_id', userId)
          .eq('reward_date', today)
          .single();
        if (existing) {
          let parsedContent = existing.content;
          let title = '';
          let rarity = 'common';
          try {
            const jsonContent = JSON.parse(existing.content);
            if (typeof jsonContent === 'object') {
              parsedContent = jsonContent.content;
              title = jsonContent.title;
              rarity = jsonContent.rarity || 'common';
            }
          } catch (_e) {}
          return {
            ...existing,
            content: parsedContent,
            title,
            rarity
          };
        }
      }
      console.error('Error creating daily reward:', insertError);
      // Fallback: DB'ye kaydedilemese bile kullanıcıya kartı göster (local only)
      return {
        id: 'local-reward-' + Date.now(),
        user_id: userId,
        reward_date: today,
        reward_type: aiContent.type,
        content: aiContent.content,
        title: aiContent.title,
        rarity: aiContent.rarity,
        is_opened: false,
        created_at: new Date().toISOString()
      };
    }

    return {
      ...newReward,
      content: aiContent.content,
      title: aiContent.title,
      rarity: aiContent.rarity
    };

  } catch (error) {
    console.error('Daily reward service error:', error);
    return null;
  }
};

/**
 * Kartı açıldı olarak işaretle
 */
export const openDailyReward = async (rewardId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('daily_rewards')
      .update({ is_opened: true })
      .eq('id', rewardId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error opening reward:', error);
    return false;
  }
};
