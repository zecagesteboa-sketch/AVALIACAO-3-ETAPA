import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppBackground } from '../components/AppBackground';
import { EmptyState } from '../components/EmptyState';
import { TaskCard } from '../components/TaskCard';
import { cancelarLembreteTarefa } from '../services/notificationService';
import {
  atualizarTarefa,
  carregarConfigFundo,
  carregarTarefas,
  ConfigFundo,
  excluirTarefa,
  salvarConfigFundo,
} from '../storage/taskStorage';
import { RootStackParamList, Tarefa } from '../types/Task';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;
type FiltroStatus = 'Todas' | 'Pendentes' | 'Concluídas';

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [filtro, setFiltro] = useState<FiltroStatus>('Todas');
  const [carregando, setCarregando] = useState<boolean>(true);
  const [configFundo, setConfigFundo] = useState<ConfigFundo>({
    tipo: 'padrao',
  });
  const [modalFundoVisivel, setModalFundoVisivel] = useState<boolean>(false);

  const sincronizarDados = useCallback(async () => {
    try {
      setCarregando(true);
      const [dados, fundoSalvo] = await Promise.all([
        carregarTarefas(),
        carregarConfigFundo(),
      ]);
      setTarefas(dados);
      setConfigFundo(fundoSalvo);
    } catch (error) {
      Alert.alert(
        'Erro ao Carregar',
        'Não foi possível recuperar as tarefas salvas no dispositivo.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      sincronizarDados();
    }, [sincronizarDados])
  );

  const aplicarTemaCor = async (tipo: 'padrao' | 'escuro' | 'roxo') => {
    const novaConfig: ConfigFundo = { tipo };
    setConfigFundo(novaConfig);
    await salvarConfigFundo(novaConfig);
    setModalFundoVisivel(false);
  };

  const handleEscolherWallpaperGaleria = async () => {
    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão Negada',
          'Permita o acesso à galeria para escolher uma imagem de fundo.'
        );
        return;
      }

      // Carrega na resolução original sem corte forçado para se adaptar a qualquer tela
      const resultado = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
        quality: 0.9,
      });

      if (!resultado.canceled && resultado.assets.length > 0) {
        const novaConfig: ConfigFundo = {
          tipo: 'imagem',
          imagemUri: resultado.assets[0].uri,
        };
        setConfigFundo(novaConfig);
        await salvarConfigFundo(novaConfig);
        setModalFundoVisivel(false);
      }
    } catch {
      Alert.alert(
        'Erro',
        'Não foi possível abrir a galeria de imagens do dispositivo.'
      );
    }
  };

  const handleToggleConcluida = async (tarefa: Tarefa) => {
    try {
      const vaiConcluir = !tarefa.concluida;
      if (vaiConcluir && tarefa.notificationId) {
        await cancelarLembreteTarefa(tarefa.notificationId);
      }

      const tarefaAtualizada: Tarefa = {
        ...tarefa,
        concluida: vaiConcluir,
        notificationId: vaiConcluir ? undefined : tarefa.notificationId,
      };
      const novaLista = await atualizarTarefa(tarefaAtualizada);
      setTarefas(novaLista);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o status da tarefa.');
    }
  };

  const handleConfirmarExclusao = (tarefa: Tarefa) => {
    Alert.alert(
      'Excluir Tarefa',
      `Tem certeza que deseja excluir "${tarefa.titulo}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelarLembreteTarefa(tarefa.notificationId);
              const novaLista = await excluirTarefa(tarefa.id);
              setTarefas(novaLista);
              Alert.alert('Sucesso', 'Tarefa excluída permanentemente.');
            } catch (error) {
              Alert.alert('Erro', 'Falha ao excluir o registro.');
            }
          },
        },
      ]
    );
  };

  const tarefasFiltradas = tarefas.filter((item) => {
    if (filtro === 'Pendentes') return !item.concluida;
    if (filtro === 'Concluídas') return item.concluida;
    return true;
  });

  const totalTarefas = tarefas.length;
  const totalPendentes = tarefas.filter((t) => !t.concluida).length;
  const totalConcluidas = tarefas.filter((t) => t.concluida).length;

  return (
    <AppBackground config={configFundo}>
      <View style={styles.container}>
        <View style={styles.headerBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.appNome}>TaskFlow Pro</Text>
            <Text style={styles.appSubtitulo}>
              Gerenciador de Tarefas & Anexos
            </Text>
          </View>

          <View style={styles.botoesHeader}>
            <TouchableOpacity
              style={styles.botaoTemaTopo}
              onPress={() => setModalFundoVisivel(true)}
            >
              <Text style={styles.textoBotaoNovo}>🎨 Fundo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoNovoTopo}
              onPress={() => navigation.navigate('TaskForm')}
            >
              <Text style={styles.textoBotaoNovo}>+ Nova</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.indicadoresContainer}>
          <View style={styles.indicadorCard}>
            <Text style={styles.indicadorValor}>{totalTarefas}</Text>
            <Text style={styles.indicadorLabel}>Total</Text>
          </View>
          <View style={styles.indicadorCard}>
            <Text style={[styles.indicadorValor, { color: '#D97706' }]}>
              {totalPendentes}
            </Text>
            <Text style={styles.indicadorLabel}>Pendentes</Text>
          </View>
          <View style={styles.indicadorCard}>
            <Text style={[styles.indicadorValor, { color: '#16A34A' }]}>
              {totalConcluidas}
            </Text>
            <Text style={styles.indicadorLabel}>Concluídas</Text>
          </View>
        </View>

        <View style={styles.filtrosRow}>
          {(['Todas', 'Pendentes', 'Concluídas'] as FiltroStatus[]).map(
            (opcao) => (
              <TouchableOpacity
                key={opcao}
                style={[
                  styles.filtroBotao,
                  filtro === opcao && styles.filtroBotaoAtivo,
                ]}
                onPress={() => setFiltro(opcao)}
              >
                <Text
                  style={[
                    styles.filtroTexto,
                    filtro === opcao && styles.filtroTextoAtivo,
                  ]}
                >
                  {opcao}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {carregando ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingTexto}>Carregando registros...</Text>
          </View>
        ) : (
          <FlatList
            data={tarefasFiltradas}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listaContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TaskCard
                tarefa={item}
                onPressDetalhes={(t) =>
                  navigation.navigate('TaskDetails', { tarefaId: t.id })
                }
                onToggleConcluida={handleToggleConcluida}
                onExcluir={handleConfirmarExclusao}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                titulo={
                  filtro === 'Todas'
                    ? 'Nenhuma tarefa cadastrada'
                    : `Nenhuma tarefa em "${filtro}"`
                }
                subtitulo={
                  filtro === 'Todas'
                    ? 'Comece adicionando sua primeira tarefa com prioridade, lembrete e anexo.'
                    : 'Altere o filtro acima ou cadastre uma nova tarefa.'
                }
                textoBotao={
                  filtro === 'Todas' ? 'Cadastrar Primeira Tarefa' : undefined
                }
                onPressBotao={
                  filtro === 'Todas'
                    ? () => navigation.navigate('TaskForm')
                    : undefined
                }
              />
            }
          />
        )}

        {/* Modal de Personalização da Tela de Fundo */}
        <Modal
          visible={modalFundoVisivel}
          transparent
          animationType="fade"
          onRequestClose={() => setModalFundoVisivel(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitulo}>🎨 Personalizar Fundo</Text>
              <Text style={styles.modalSubtitulo}>
                Escolha um wallpaper da sua galeria ou um tema de cores
              </Text>

              <TouchableOpacity
                style={[styles.opcaoFundo, styles.opcaoGaleria]}
                onPress={handleEscolherWallpaperGaleria}
              >
                <Text style={styles.textoOpcaoBranco}>
                  🖼️ Escolher Imagem da Galeria
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.opcaoFundo, styles.opcaoEscuro]}
                onPress={() => aplicarTemaCor('escuro')}
              >
                <Text style={styles.textoOpcaoBranco}>🌙 Modo Noturno</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.opcaoFundo, styles.opcaoRoxo]}
                onPress={() => aplicarTemaCor('roxo')}
              >
                <Text style={styles.textoOpcaoBranco}>🟣 Roxo Neon</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.opcaoFundo, styles.opcaoPadrao]}
                onPress={() => aplicarTemaCor('padrao')}
              >
                <Text style={styles.textoOpcaoEscuro}>☀️ Padrão Claro</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoFecharModal}
                onPress={() => setModalFundoVisivel(false)}
              >
                <Text style={styles.textoFecharModal}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  headerBanner: {
    backgroundColor: 'rgba(30, 58, 138, 0.94)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  appNome: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  appSubtitulo: {
    fontSize: 11,
    color: '#BFDBFE',
    marginTop: 2,
  },
  botoesHeader: {
    flexDirection: 'row',
    gap: 8,
  },
  botaoTemaTopo: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  botaoNovoTopo: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#60A5FA',
  },
  textoBotaoNovo: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  indicadoresContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  indicadorCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  indicadorValor: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  indicadorLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  filtrosRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filtroBotao: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  filtroBotaoAtivo: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filtroTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  filtroTextoAtivo: {
    color: '#FFFFFF',
  },
  listaContent: {
    paddingBottom: 28,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingTexto: {
    marginTop: 10,
    color: '#64748B',
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    gap: 10,
  },
  modalTitulo: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  modalSubtitulo: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 6,
  },
  opcaoFundo: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  opcaoGaleria: {
    backgroundColor: '#2563EB',
  },
  opcaoEscuro: {
    backgroundColor: '#0F172A',
  },
  opcaoRoxo: {
    backgroundColor: '#5B21B6',
  },
  opcaoPadrao: {
    backgroundColor: '#E2E8F0',
  },
  textoOpcaoBranco: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  textoOpcaoEscuro: {
    color: '#1E293B',
    fontWeight: '700',
    fontSize: 14,
  },
  botaoFecharModal: {
    marginTop: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  textoFecharModal: {
    color: '#64748B',
    fontWeight: '700',
    fontSize: 14,
  },
});