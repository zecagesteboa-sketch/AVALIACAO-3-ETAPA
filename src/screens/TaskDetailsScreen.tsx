import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  atualizarTarefa,
  buscarTarefaPorId,
  excluirTarefa,
} from '../storage/taskStorage';
import { RootStackParamList, Tarefa } from '../types/Task';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetails'>;

export const TaskDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { tarefaId } = route.params;
  const [tarefa, setTarefa] = useState<Tarefa | null>(null);
  const [carregando, setCarregando] = useState<boolean>(true);

  const carregarDetalhes = useCallback(async () => {
    try {
      setCarregando(true);
      const encontrada = await buscarTarefaPorId(tarefaId);
      setTarefa(encontrada ?? null);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os detalhes da tarefa.');
    } finally {
      setCarregando(false);
    }
  }, [tarefaId]);

  useFocusEffect(
    useCallback(() => {
      carregarDetalhes();
    }, [carregarDetalhes])
  );

  // Recurso Nativo 2: Compartilhamento nativo do dispositivo
  const handleCompartilhar = async () => {
    if (!tarefa) return;

    try {
      const mensagem = [
        `📌 *Tarefa - TaskFlow Pro*`,
        `• *Título:* ${tarefa.titulo}`,
        `• *Prioridade:* ${tarefa.prioridade}`,
        `• *Status:* ${tarefa.concluida ? 'Concluída ✅' : 'Pendente ⏳'}`,
        tarefa.prazo ? `• *Prazo:* ${tarefa.prazo}` : null,
        `• *Descrição:* ${tarefa.descricao}`,
      ]
        .filter(Boolean)
        .join('\n');

      await Share.share({
        title: tarefa.titulo,
        message: mensagem,
      });
    } catch (error) {
      Alert.alert(
        'Erro ao Compartilhar',
        'Não foi possível abrir o compartilhamento nativo neste dispositivo.'
      );
    }
  };

  const handleAlternarStatus = async () => {
    if (!tarefa) return;

    try {
      const atualizada: Tarefa = {
        ...tarefa,
        concluida: !tarefa.concluida,
      };
      await atualizarTarefa(atualizada);
      setTarefa(atualizada);
      Alert.alert(
        'Status Atualizado',
        `A tarefa foi marcada como ${
          atualizada.concluida ? 'Concluída' : 'Pendente'
        }.`
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível alterar o estado da tarefa.');
    }
  };

  const handleExcluir = () => {
    if (!tarefa) return;

    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir "${tarefa.titulo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirTarefa(tarefa.id);
              Alert.alert('Excluída', 'Registro removido com sucesso.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a tarefa.');
            }
          },
        },
      ]
    );
  };

  if (carregando) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!tarefa) {
    return (
      <View style={styles.centralizado}>
        <Text style={styles.erroTexto}>Tarefa não encontrada.</Text>
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textoBotaoBranco}>Voltar para Listagem</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.card}>
        <View style={styles.headerCard}>
          <PriorityBadge prioridade={tarefa.prioridade} />
          <Text style={styles.statusTag}>
            {tarefa.concluida ? '✅ Concluída' : '⏳ Pendente'}
          </Text>
        </View>

        <Text style={styles.titulo}>{tarefa.titulo}</Text>

        <View style={styles.metaContainer}>
          <Text style={styles.metaTexto}>
            🗓️ Criada em: {tarefa.dataCriacao}
          </Text>
          {tarefa.prazo ? (
            <Text style={styles.metaTexto}>📅 Prazo: {tarefa.prazo}</Text>
          ) : null}
        </View>

        <Text style={styles.secaoLabel}>Descrição</Text>
        <Text style={styles.descricao}>{tarefa.descricao}</Text>

        <Text style={styles.secaoLabel}>Anexo Fotográfico</Text>
        {tarefa.imagemUri ? (
          <Image source={{ uri: tarefa.imagemUri }} style={styles.imagemGrande} />
        ) : (
          <View style={styles.semAnexoBox}>
            <Text style={styles.semAnexoTexto}>
              Nenhuma fotografia associada a este registro.
            </Text>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.botaoAcao,
          tarefa.concluida ? styles.botaoReabrir : styles.botaoConcluir,
        ]}
        onPress={handleAlternarStatus}
      >
        <Text style={styles.textoBotaoBranco}>
          {tarefa.concluida
            ? '↩️ Reabrir Tarefa'
            : '✅ Marcar como Concluída'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.botaoAcao, styles.botaoEditar]}
        onPress={() => navigation.navigate('TaskForm', { tarefa })}
      >
        <Text style={styles.textoBotaoBranco}>✏️ Editar Informações</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.botaoAcao, styles.botaoCompartilhar]}
        onPress={handleCompartilhar}
      >
        <Text style={styles.textoBotaoBranco}>📤 Compartilhar Tarefa</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.botaoAcao, styles.botaoExcluir]}
        onPress={handleExcluir}
      >
        <Text style={styles.textoBotaoBranco}>🗑️ Excluir Tarefa</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },
  centralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  erroTexto: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  headerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statusTag: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  titulo: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 10,
  },
  metaContainer: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    gap: 4,
    marginBottom: 16,
  },
  metaTexto: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  secaoLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: 8,
  },
  descricao: {
    fontSize: 15,
    color: '#1E293B',
    lineHeight: 22,
    marginBottom: 12,
  },
  imagemGrande: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    marginTop: 4,
    resizeMode: 'cover',
  },
  semAnexoBox: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  semAnexoTexto: {
    color: '#64748B',
    fontSize: 13,
  },
  botaoAcao: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  botaoConcluir: {
    backgroundColor: '#16A34A',
  },
  botaoReabrir: {
    backgroundColor: '#D97706',
  },
  botaoEditar: {
    backgroundColor: '#2563EB',
  },
  botaoCompartilhar: {
    backgroundColor: '#0284C7',
  },
  botaoExcluir: {
    backgroundColor: '#DC2626',
  },
  botaoVoltar: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  textoBotaoBranco: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});