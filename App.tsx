/**
 * Reanimated Demo App
 *
 * @format
 */

import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';

const Colors = {
  darker: '#1c1c1e',
  lighter: '#f2f2f7',
  card: '#ffffff',
  cardDark: '#2c2c2e',
  text: '#1c1c1e',
  textDark: '#f2f2f7',
  accent: '#6c5ce7',
};

type ExampleCardProps = {
  title: string;
  description: string;
  isDarkMode: boolean;
  children: React.ReactNode;
};

function ExampleCard({
  title,
  description,
  isDarkMode,
  children,
}: ExampleCardProps): JSX.Element {
  return (
    <View
      style={[
        styles.card,
        {backgroundColor: isDarkMode ? Colors.cardDark : Colors.card},
      ]}>
      <Text
        style={[
          styles.cardTitle,
          {color: isDarkMode ? Colors.textDark : Colors.text},
        ]}>
        {title}
      </Text>
      <Text style={styles.cardDescription}>{description}</Text>
      <View style={styles.cardContent}>{children}</View>
    </View>
  );
}

// Example 1: Spring-based scaling on press.
function SpringExample(): JSX.Element {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={() => {
        scale.value = withSpring(1.5);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}>
      <Animated.View style={[styles.box, styles.springBox, animatedStyle]}>
        <Text style={styles.boxLabel}>Press</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

// Example 2: Timing-based rotation toggle.
function RotateExample(): JSX.Element {
  const rotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{rotateZ: `${rotation.value}deg`}],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        rotation.value = withTiming(rotation.value + 90, {
          duration: 500,
          easing: Easing.inOut(Easing.quad),
        });
      }}>
      <Animated.View style={[styles.box, styles.rotateBox, animatedStyle]}>
        <Text style={styles.boxLabel}>Tap</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

// Example 3: Continuously looping color + translation animation.
function LoopExample(): JSX.Element {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {duration: 1500, easing: Easing.inOut(Easing.ease)}),
      -1,
      true,
    );
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateX: progress.value * 120 - 60}],
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['#e17055', '#0984e3'],
    ),
  }));

  return (
    <Animated.View style={[styles.box, animatedStyle]}>
      <Text style={styles.boxLabel}>Loop</Text>
    </Animated.View>
  );
}

function App(): JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  return (
    <SafeAreaView style={[styles.flex, backgroundStyle]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text
          style={[
            styles.heading,
            {color: isDarkMode ? Colors.textDark : Colors.text},
          ]}>
          Reanimated Demo
        </Text>

        <ExampleCard
          title="Spring Scale"
          description="Press and hold the box to scale it with a spring."
          isDarkMode={isDarkMode}>
          <SpringExample />
        </ExampleCard>

        <ExampleCard
          title="Timing Rotation"
          description="Tap the box to rotate it 90° with an easing curve."
          isDarkMode={isDarkMode}>
          <RotateExample />
        </ExampleCard>

        <ExampleCard
          title="Repeating Loop"
          description="An infinite back-and-forth move with color interpolation."
          isDarkMode={isDarkMode}>
          <LoopExample />
        </ExampleCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 48,
  },
  heading: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  cardDescription: {
    fontSize: 14,
    color: '#8e8e93',
    marginTop: 4,
    marginBottom: 16,
  },
  cardContent: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  box: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  springBox: {
    backgroundColor: '#00b894',
  },
  rotateBox: {
    backgroundColor: '#fdcb6e',
  },
  boxLabel: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

export default App;
