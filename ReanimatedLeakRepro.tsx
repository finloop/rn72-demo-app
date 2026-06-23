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

// APP-LEVEL FIX: isolate the animated view in a React.memo child with no
// changing props. The parent still re-renders every tick, but React skips
// re-rendering this child -> its componentDidUpdate never fires -> no per-render
// viewDescriptors.add -> no Shareable churn -> no leak.
const AnimatedBox = React.memo(function AnimatedBox() {
    const sv = useSharedValue(1);
    const aStyle = useAnimatedStyle(() => ({ opacity: sv.value }));
    return (
        <Reanimated.View style={aStyle}>
            <Text style={styles.text}>anim</Text>
        </Reanimated.View>
    );
});

function MinimalOneAnimStyleFastTickBlock() {
    const [tick, setTick] = React.useState(0);

    React.useEffect(() => {
        startRotater(1000);
        // Parent still re-renders every store tick...
        const unsubscribe = useProbeStore.subscribe(
            (s) => s.pageIndex,
            () => setTick((t) => t + 1),
        );
        return () => {
            unsubscribe();
        };
    }, []);

    return (
        <>
            {/* ...but the memoized AnimatedBox is insulated from those re-renders. */}
            <Text style={styles.text}>tick: {tick}</Text>
            <AnimatedBox />
        </>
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
