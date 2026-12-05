import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function agendarLembreteTarefa(
  titulo: string,
  descricao: string,
  dataDisparo: Date,
  dataHoraFormatada: string
): Promise<string | undefined> {
  try {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Recurso Indisponível',
        'As notificações locais funcionam apenas em dispositivos móveis (Android/iOS).'
      );
      return undefined;
    }

    const permissaoAtual = await Notifications.getPermissionsAsync();
    let statusFinal = permissaoAtual.status;

    if (statusFinal !== 'granted') {
      const novaPermissao = await Notifications.requestPermissionsAsync();
      statusFinal = novaPermissao.status;
    }

    if (statusFinal !== 'granted') {
      Alert.alert(
        'Permissão Negada',
        'Você não concedeu permissão para notificações. A tarefa será salva, mas o lembrete não será disparado.'
      );
      return undefined;
    }

    const segundosAteDisparo = Math.max(
      2,
      Math.round((dataDisparo.getTime() - Date.now()) / 1000)
    );

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ Lembrete: ${titulo}`,
        body: `Compromisso marcado para ${dataHoraFormatada}. ${descricao}`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: segundosAteDisparo,
        repeats: false,
      },
    });

    return notificationId;
  } catch (error) {
    console.warn('Aviso ao agendar notificação:', error);
    Alert.alert(
      'Aviso de Notificação',
      'Não foi possível agendar o lembrete neste dispositivo, mas a tarefa será salva normalmente.'
    );
    return undefined;
  }
}

export async function cancelarLembreteTarefa(
  notificationId?: string
): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn('Aviso ao cancelar notificação:', error);
  }
}