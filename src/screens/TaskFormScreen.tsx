import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  agendarLembreteTarefa,
  cancelarLembreteTarefa,
} from '../services/notificationService';
import { adicionarTarefa, atualizarTarefa } from '../storage/taskStorage';
import { Prioridade, RootStackParamList, Tarefa } from '../types/Task';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskForm'>;

function formatarDataInput(texto: string): string {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);
  if (numeros.length <= 2) return numeros;
  if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
}

function formatarHoraInput(texto: string): string {
  const numeros = texto.replace(/\D/g, '').slice(0, 4);
  if (numeros.length <= 2) return numeros;
  return `${numeros.slice(0, 2)}:${numeros.slice(2)}`;
}

function parseDataHoraBrasil(dataStr: string, horaStr: string): Date | null {
  const partesData = dataStr.split('/');
  const partesHora = horaStr.split(':');
  if (partesData.length !== 3 || partesHora.length !== 2) return null;

  const dia = Number(partesData[0]);
  const mes = Number(partesData[1]);
  const ano = Number(partesData[2]);
  const hora = Number(partesHora[0]);
  const minuto = Number(partesHora[1]);

  if (
    isNaN(dia) ||
    isNaN(mes) ||
    isNaN(ano) ||
    isNaN(hora) ||
    isNaN(minuto) ||
    ano < 2024 ||
    mes < 1 ||
    mes > 12 ||
    dia < 1 ||
    dia > 31 ||
    hora < 0 ||
    hora > 23 ||
    minuto < 0 ||
    minuto > 59
  ) {
    return null;
  }

  const data = new Date(ano, mes - 1, dia, hora, minuto, 0);
  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  return data;
}

export const TaskFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const tarefaEmEdicao = route.params?.tarefa;
  const modoEdicao = Boolean(tarefaEmEdicao);

  const extrairDataInicial = () => {
    if (!tarefaEmEdicao?.lembreteDataHora) return '';
    return tarefaEmEdicao.lembreteDataHora.split(' às ')[0] ?? '';
  };

  const extrairHoraInicial = () => {
    if (!tarefaEmEdicao?.lembreteDataHora) return '';
    return tarefaEmEdicao.lembreteDataHora.split(' às ')[1] ?? '';
  };

  const [titulo, setTitulo] = useState<string>(tarefaEmEdicao?.titulo ?? '');
  const [descricao, setDescricao] = useState<string>(
    tarefaEmEdicao?.descricao ?? ''
  );
  const [prazo, setPrazo] = useState<string>(tarefaEmEdicao?.prazo ?? '');
  const [prioridade, setPrioridade] = useState<Prioridade>(
    tarefaEmEdicao?.prioridade ?? 'Média'
  );
  const [imagemUri, setImagemUri] = useState<string | undefined>(
    tarefaEmEdicao?.imagemUri
  );

  // Estados do Lembrete / Notificação Local
  const [lembreteAtivo, setLembreteAtivo] = useState<boolean>(
    tarefaEmEdicao?.lembreteAtivo ?? false
  );
  const [dataLembrete, setDataLembrete] = useState<string>(extrairDataInicial);
  const [horaLembrete, setHoraLembrete] = useState<string>(extrairHoraInicial);
  const [dataRapidaTeste, setDataRapidaTeste] = useState<Date | null>(null);

  const [erroValidacao, setErroValidacao] = useState<string>('');
  const [salvando, setSalvando] = useState<boolean>(false);

  useEffect(() => {
    navigation.setOptions({
      title: modoEdicao ? 'Editar Tarefa' : 'Nova Tarefa',
    });
  }, [modoEdicao, navigation]);

  const preencherCamposComDate = (alvo: Date, isTesteSegundos = false) => {
    const dia = String(alvo.getDate()).padStart(2, '0');
    const mes = String(alvo.getMonth() + 1).padStart(2, '0');
    const ano = alvo.getFullYear();
    const hora = String(alvo.getHours()).padStart(2, '0');
    const min = String(alvo.getMinutes()).padStart(2, '0');

    setDataLembrete(`${dia}/${mes}/${ano}`);
    setHoraLembrete(`${hora}:${min}`);
    setDataRapidaTeste(isTesteSegundos ? alvo : null);
  };

  const aplicarAtalhoLembrete = (tipo: '15s' | '1h' | 'amanha') => {
    const agora = new Date();
    if (tipo === '15s') {
      const em15s = new Date(agora.getTime() + 15 * 1000);
      preencherCamposComDate(em15s, true);
    } else if (tipo === '1h') {
      const em1h = new Date(agora.getTime() + 60 * 60 * 1000);
      preencherCamposComDate(em1h, false);
    } else {
      const amanha = new Date(agora);
      amanha.setDate(amanha.getDate() + 1);
      amanha.setHours(9, 0, 0, 0);
      preencherCamposComDate(amanha, false);
    }
  };

  // Recurso Nativo 1A: Capturar foto com a Câmera
  const handleTirarFoto = async () => {
    try {
      const permissao = await ImagePicker.requestCameraPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão Negada',
          'Você não concedeu permissão para acessar a câmera. Habilite nas configurações do dispositivo para tirar fotos.'
        );
        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!resultado.canceled && resultado.assets.length > 0) {
        setImagemUri(resultado.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Recurso Indisponível',
        'Não foi possível abrir a câmera neste dispositivo ou emulador. Tente selecionar uma imagem da galeria.'
      );
    }
  };

  // Recurso Nativo 1B: Selecionar imagem da Galeria
  const handleEscolherDaGaleria = async () => {
    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão Negada',
          'É necessário permitir o acesso à galeria de imagens para anexar uma foto.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!resultado.canceled && resultado.assets.length > 0) {
        setImagemUri(resultado.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Erro ao Acessar Galeria',
        'Ocorreu uma falha ao abrir a galeria de imagens do dispositivo.'
      );
    }
  };

  const handleSalvar = async () => {
    if (!titulo.trim()) {
      setErroValidacao('O campo Título é obrigatório.');
      Alert.alert('Campo Obrigatório', 'Por favor, informe o título da tarefa.');
      return;
    }

    if (!descricao.trim()) {
      setErroValidacao('O campo Descrição é obrigatório.');
      Alert.alert(
        'Campo Obrigatório',
        'Por favor, informe uma descrição para a tarefa.'
      );
      return;
    }

    let dataDisparoFinal: Date | null = null;
    let lembreteTextoFinal: string | undefined = undefined;

    if (lembreteAtivo) {
      dataDisparoFinal =
        dataRapidaTeste ?? parseDataHoraBrasil(dataLembrete, horaLembrete);

      if (!dataDisparoFinal) {
        setErroValidacao(
          'Informe uma data (DD/MM/AAAA) e horário (HH:MM) válidos para o lembrete.'
        );
        Alert.alert(
          'Data ou Horário Inválido',
          'Preencha corretamente a data (ex: 10/12/2026) e o horário (ex: 14:30) do lembrete.'
        );
        return;
      }

      if (dataDisparoFinal.getTime() <= Date.now()) {
        setErroValidacao('O horário do lembrete deve estar no futuro.');
        Alert.alert(
          'Horário no Passado',
          'Escolha uma data e um horário futuros para receber a notificação.'
        );
        return;
      }

      lembreteTextoFinal = `${dataLembrete} às ${horaLembrete}`;
    }

    setErroValidacao('');
    setSalvando(true);

    try {
      // Se estava editando e já existia uma notificação anterior, cancela a antiga
      if (modoEdicao && tarefaEmEdicao?.notificationId) {
        await cancelarLembreteTarefa(tarefaEmEdicao.notificationId);
      }

      let novoNotificationId: string | undefined = undefined;
      if (lembreteAtivo && dataDisparoFinal && lembreteTextoFinal) {
        novoNotificationId = await agendarLembreteTarefa(
          titulo.trim(),
          descricao.trim(),
          dataDisparoFinal,
          lembreteTextoFinal
        );
      }

      if (modoEdicao && tarefaEmEdicao) {
        const tarefaAtualizada: Tarefa = {
          ...tarefaEmEdicao,
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          prazo: prazo.trim(),
          prioridade,
          imagemUri,
          lembreteAtivo,
          lembreteDataHora: lembreteTextoFinal,
          notificationId: novoNotificationId,
        };
        await atualizarTarefa(tarefaAtualizada);
        Alert.alert('Sucesso', 'Tarefa atualizada com sucesso!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        const novaTarefa: Tarefa = {
          id: Date.now().toString(),
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          prazo: prazo.trim(),
          prioridade,
          concluida: false,
          dataCriacao: new Date().toLocaleDateString('pt-BR'),
          imagemUri,
          lembreteAtivo,
          lembreteDataHora: lembreteTextoFinal,
          notificationId: novoNotificationId,
        };
        await adicionarTarefa(novaTarefa);
        Alert.alert(
          'Sucesso',
          novoNotificationId
            ? `Tarefa cadastrada e lembrete agendado para ${lembreteTextoFinal}!`
            : 'Nova tarefa cadastrada com sucesso!',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Erro de Persistência',
        'Não foi possível salvar a tarefa no armazenamento local.'
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {erroValidacao ? (
          <View style={styles.alertaErro}>
            <Text style={styles.alertaErroTexto}>⚠️ {erroValidacao}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Título da Tarefa *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Entregar trabalho de Mobile"
          placeholderTextColor="#94A3B8"
          value={titulo}
          onChangeText={setTitulo}
          maxLength={80}
        />

        <Text style={styles.label}>Descrição Detalhada *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descreva os detalhes, requisitos ou observações..."
          placeholderTextColor="#94A3B8"
          value={descricao}
          onChangeText={setDescricao}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.label}>Prazo / Data Prevista (Opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 10/12/2026"
          placeholderTextColor="#94A3B8"
          value={prazo}
          onChangeText={setPrazo}
          maxLength={30}
        />

        <Text style={styles.label}>Nível de Prioridade *</Text>
        <View style={styles.prioridadesRow}>
          {(['Baixa', 'Média', 'Alta'] as Prioridade[]).map((nivel) => {
            const selecionado = prioridade === nivel;
            return (
              <TouchableOpacity
                key={nivel}
                style={[
                  styles.prioridadeOpcao,
                  selecionado && styles.prioridadeOpcaoAtiva,
                ]}
                onPress={() => setPrioridade(nivel)}
              >
                <Text
                  style={[
                    styles.prioridadeTexto,
                    selecionado && styles.prioridadeTextoAtivo,
                  ]}
                >
                  {nivel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Recurso Nativo 2: Lembrete de Compromisso com Notificação Local */}
        <View style={styles.lembreteBox}>
          <View style={styles.lembreteHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.lembreteTitulo}>
                🔔 Lembrete de Compromisso
              </Text>
              <Text style={styles.lembreteSubtitulo}>
                Receba uma notificação no horário agendado
              </Text>
            </View>
            <Switch
              value={lembreteAtivo}
              onValueChange={(valor) => {
                setLembreteAtivo(valor);
                if (valor && !dataLembrete && !horaLembrete) {
                  aplicarAtalhoLembrete('1h');
                }
              }}
              trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
              thumbColor={lembreteAtivo ? '#2563EB' : '#F8FAFC'}
            />
          </View>

          {lembreteAtivo && (
            <View style={styles.lembreteCampos}>
              <Text style={styles.atalhosLabel}>Atalhos rápidos:</Text>
              <View style={styles.atalhosRow}>
                <TouchableOpacity
                  style={styles.atalhoChip}
                  onPress={() => aplicarAtalhoLembrete('15s')}
                >
                  <Text style={styles.atalhoTexto}>⚡ Em 15 seg</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.atalhoChip}
                  onPress={() => aplicarAtalhoLembrete('1h')}
                >
                  <Text style={styles.atalhoTexto}>🕐 Em 1 hora</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.atalhoChip}
                  onPress={() => aplicarAtalhoLembrete('amanha')}
                >
                  <Text style={styles.atalhoTexto}>🌅 Amanhã 09h</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dataHoraRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.miniLabel}>Data (DD/MM/AAAA) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="05/12/2026"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    maxLength={10}
                    value={dataLembrete}
                    onChangeText={(txt) => {
                      setDataRapidaTeste(null);
                      setDataLembrete(formatarDataInput(txt));
                    }}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.miniLabel}>Horário (HH:MM) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="14:30"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    maxLength={5}
                    value={horaLembrete}
                    onChangeText={(txt) => {
                      setDataRapidaTeste(null);
                      setHoraLembrete(formatarHoraInput(txt));
                    }}
                  />
                </View>
              </View>
            </View>
          )}
        </View>

        <Text style={styles.label}>Anexo Fotográfico (Câmera ou Galeria)</Text>
        <View style={styles.botoesImagemRow}>
          <TouchableOpacity
            style={styles.botaoMidia}
            onPress={handleTirarFoto}
          >
            <Text style={styles.textoBotaoMidia}>📷 Tirar Foto</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoMidia}
            onPress={handleEscolherDaGaleria}
          >
            <Text style={styles.textoBotaoMidia}>🖼️ Galeria</Text>
          </TouchableOpacity>
        </View>

        {imagemUri ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: imagemUri }} style={styles.imagemPreview} />
            <TouchableOpacity
              style={styles.botaoRemoverImagem}
              onPress={() => setImagemUri(undefined)}
            >
              <Text style={styles.textoRemoverImagem}>Remover Anexo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.semImagemBox}>
            <Text style={styles.semImagemTexto}>
              Nenhuma imagem anexada a esta tarefa.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.botaoSalvar, salvando && styles.botaoDesabilitado]}
          onPress={handleSalvar}
          disabled={salvando}
        >
          <Text style={styles.textoBotaoSalvar}>
            {salvando
              ? 'Salvando...'
              : modoEdicao
              ? 'Salvar Alterações'
              : 'Cadastrar Tarefa'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoCancelar}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textoBotaoCancelar}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  alertaErro: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  alertaErroTexto: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '700',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  textArea: {
    minHeight: 100,
  },
  prioridadesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  prioridadeOpcao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  prioridadeOpcaoAtiva: {
    backgroundColor: '#1E3A8A',
    borderColor: '#1E3A8A',
  },
  prioridadeTexto: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  prioridadeTextoAtivo: {
    color: '#FFFFFF',
  },
  lembreteBox: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  lembreteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  lembreteTitulo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  lembreteSubtitulo: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  lembreteCampos: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  atalhosLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  atalhosRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  atalhoChip: {
    flex: 1,
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  atalhoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6D28D9',
  },
  dataHoraRow: {
    flexDirection: 'row',
    gap: 10,
  },
  miniLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  botoesImagemRow: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoMidia: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#93C5FD',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotaoMidia: {
    color: '#1D4ED8',
    fontWeight: '700',
    fontSize: 14,
  },
  previewContainer: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  imagemPreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  botaoRemoverImagem: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
  },
  textoRemoverImagem: {
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 12,
  },
  semImagemBox: {
    marginTop: 10,
    padding: 14,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    alignItems: 'center',
  },
  semImagemTexto: {
    color: '#64748B',
    fontSize: 13,
  },
  botaoSalvar: {
    backgroundColor: '#2563EB',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoBotaoSalvar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  botaoCancelar: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#E2E8F0',
  },
  textoBotaoCancelar: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '700',
  },
});