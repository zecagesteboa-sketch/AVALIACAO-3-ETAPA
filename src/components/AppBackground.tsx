import React from 'react';
import {
  ImageBackground,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { ConfigFundo } from '../storage/taskStorage';

interface AppBackgroundProps {
  config: ConfigFundo;
  children: React.ReactNode;
}

export const AppBackground: React.FC<AppBackgroundProps> = ({
  config,
  children,
}) => {
  const { width } = useWindowDimensions();

  if (config.tipo === 'imagem' && config.imagemUri) {
    return (
      <ImageBackground
        source={{ uri: config.imagemUri }}
        style={[styles.container, { width }]}
        imageStyle={styles.imagemResponsiva}
        resizeMode="cover"
      >
        <View style={styles.overlayEquilibrado}>{children}</View>
      </ImageBackground>
    );
  }

  const corFundo =
    config.tipo === 'escuro'
      ? '#0F172A'
      : config.tipo === 'roxo'
      ? '#2E1065'
      : '#F1F5F9';

  return (
    <View style={[styles.container, { width, backgroundColor: corFundo }]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imagemResponsiva: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlayEquilibrado: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.38)',
  },
});