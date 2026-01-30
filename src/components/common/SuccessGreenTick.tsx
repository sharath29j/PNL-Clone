import * as React from 'react';
import Svg, { Circle, Path, G } from 'react-native-svg';

interface SuccessGreenTickProps {
    width?: number;
    height?: number;
}

const SuccessGreenTick: React.FC<SuccessGreenTickProps> = ({ width = 222, height = 160 }) => {
    return (
        <Svg width={width} height={height} viewBox="0 0 222 160" fill="none">
            {/* Sparkle/Star decorations */}
            {/* Top right star */}
            <G opacity="0.8">
                <Path
                    d="M197 46L199.5 53.5L207 56L199.5 58.5L197 66L194.5 58.5L187 56L194.5 53.5L197 46Z"
                    fill="#F59E0B"
                />
            </G>

            {/* Top left star */}
            <G opacity="0.8">
                <Path
                    d="M77 64L78.5 68.5L83 70L78.5 71.5L77 76L75.5 71.5L71 70L75.5 68.5L77 64Z"
                    fill="#F59E0B"
                />
            </G>

            {/* Bottom right star */}
            <G opacity="0.8">
                <Path
                    d="M183 114L184.5 118.5L189 120L184.5 121.5L183 126L181.5 121.5L177 120L181.5 118.5L183 114Z"
                    fill="#F59E0B"
                />
            </G>

            {/* Bottom left small star */}
            <G opacity="0.8">
                <Path
                    d="M91 124L92 127L95 128L92 129L91 132L90 129L87 128L90 127L91 124Z"
                    fill="#F59E0B"
                />
            </G>

            {/* Main green circle with checkmark */}
            <Circle cx="111" cy="80" r="50" fill="#27AE60" />

            {/* White checkmark */}
            <Path
                d="M95 80L105 90L127 68"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
        </Svg>
    );
};

export default SuccessGreenTick;
