import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tarefa } from '../types/Task';

const STORAGE_KEY = '@TaskFlowPro:tarefas_v1';
const BACKGROUND_KEY = '@TaskFlowPro:fundo_v1';

export interface ConfigFundo {
  tipo: 'padrao' | 'escuro' | 'roxo' | 'imagem';
  imagemUri?: string;
}

export async function carregarTarefas(): Promise<Tarefa[]> {
  try {
    const dadosSalvos = await AsyncStorage.getItem(STORAGE_KEY);
    if (!dadosSalvos) {
      return [];
    }
    return JSON.parse(dadosSalvos) as Tarefa[];
  } catch (error) {
    console.error('Erro ao carregar tarefas do AsyncStorage:', error);
    throw new Error('Não foi possível carregar os registros salvos.');
  }
}

export async function salvarListaTarefas(tarefas: Tarefa[]): Promise<void> {
  try {
    const jsonValue = JSON.stringify(tarefas);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (error) {
    console.error('Erro ao salvar tarefas no AsyncStorage:', error);
    throw new Error('Não foi possível salvar os dados no dispositivo.');
  }
}

export async function adicionarTarefa(novaTarefa: Tarefa): Promise<Tarefa[]> {
  const tarefasAtuais = await carregarTarefas();
  const listaAtualizada = [novaTarefa, ...tarefasAtuais];
  await salvarListaTarefas(listaAtualizada);
  return listaAtualizada;
}

export async function atualizarTarefa(tarefaEditada: Tarefa): Promise<Tarefa[]> {
  const tarefasAtuais = await carregarTarefas();
  const listaAtualizada = tarefasAtuais.map((item) =>
    item.id === tarefaEditada.id ? tarefaEditada : item
  );
  await salvarListaTarefas(listaAtualizada);
  return listaAtualizada;
}

export async function excluirTarefa(id: string): Promise<Tarefa[]> {
  const tarefasAtuais = await carregarTarefas();
  const listaAtualizada = tarefasAtuais.filter((item) => item.id !== id);
  await salvarListaTarefas(listaAtualizada);
  return listaAtualizada;
}

export async function buscarTarefaPorId(id: string): Promise<Tarefa | undefined> {
  const tarefasAtuais = await carregarTarefas();
  return tarefasAtuais.find((item) => item.id === id);
}

export async function salvarConfigFundo(config: ConfigFundo): Promise<void> {
  try {
    await AsyncStorage.setItem(BACKGROUND_KEY, JSON.stringify(config));
  } catch (error) {
    console.warn('Erro ao salvar configuração de fundo:', error);
  }
}

export async function carregarConfigFundo(): Promise<ConfigFundo> {
  try {
    const salvo = await AsyncStorage.getItem(BACKGROUND_KEY);
    if (!salvo) {
      return { tipo: 'padrao' };
    }
    return JSON.parse(salvo) as ConfigFundo;
  } catch {
    return { tipo: 'padrao' };
  }
}