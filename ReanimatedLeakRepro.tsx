import * as React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ------- Module-level store --------------------------------------------------

type ProbeStore = {
    pageIndex: number;
    setPageIndex: (n: number) => void;
};

const useProbeStore = create<ProbeStore>()(
    subscribeWithSelector((set) => ({
        pageIndex: 0,
        setPageIndex: (n) => set({ pageIndex: n }),
    })),
);

// Ticks the store once every `intervalMs`. Started lazily on first mount.
let rotaterStarted = false;
function startRotater(intervalMs = 1000) {
    if (rotaterStarted) return;
    rotaterStarted = true;
    setInterval(() => {
        const s = useProbeStore.getState();
        s.setPageIndex(s.pageIndex + 1);
    }, intervalMs);
}

// ------- The minimal leaking block ------------------------------------------

function MinimalOneAnimStyleFastTickBlock() {
    const [tick, setTick] = React.useState(0);
    const sv = useSharedValue(1);
    // Idiomatic Reanimated 3 — no dependency array. The Babel plugin
    // auto-tracks shared value reads inside the worklet.
    const aStyle = useAnimatedStyle(() => ({ opacity: sv.value }));

    React.useEffect(() => {
        startRotater(1000);
        // Bump local state on every store tick so the component re-renders.
        const unsubscribe = useProbeStore.subscribe(
            (s) => s.pageIndex,
            () => setTick((t) => t + 1),
        );
        return () => {
            unsubscribe();
        };
    }, []);

    return (
        <Reanimated.View style={aStyle}>
            <Text style={styles.text}>tick: {tick}</Text>
        </Reanimated.View>
    );
}

// ------- App root -----------------------------------------------------------

export function ReanimatedLeakRepro() {
    return (
        <View style={styles.root}>
            <Text style={styles.label}>ReanimatedLeakRepro</Text>
            <MinimalOneAnimStyleFastTickBlock />
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: 'black',
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        color: 'white',
        fontSize: 18,
        position: 'absolute',
        top: 24,
    },
    text: {
        color: 'white',
        fontSize: 16,
    },
});
