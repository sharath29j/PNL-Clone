import React, { useEffect, useRef } from 'react';
import { Animated, Easing, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../../../styles/theme';

interface LoaderIconProps {
    size?: number;
    color?: string;
    style?: ViewStyle;
}

const LoaderIcon: React.FC<LoaderIconProps> = ({ size = 21, color = colors.primaryBlue, style }) => {
    const spinValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(spinValue, {
                toValue: 1,
                duration: 1000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, [spinValue]);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Animated.View style={[{ transform: [{ rotate: spin }] }, style]}>
            <Svg width={size} height={size} viewBox="0 0 21 21" fill="none">
                <Path
                    d="M19.2923 10.107C19.8531 10.107 20.313 10.5627 20.257 11.1207C20.0914 12.7708 19.5235 14.3607 18.5965 15.7481C17.4807 17.4179 15.8949 18.7194 14.0396 19.4879C12.1842 20.2564 10.1426 20.4575 8.17293 20.0657C6.20328 19.6739 4.39403 18.7069 2.97399 17.2868C1.55395 15.8668 0.586892 14.0575 0.195103 12.0879C-0.196685 10.1182 0.00439495 8.07664 0.772916 6.22126C1.54144 4.36589 2.84288 2.78008 4.51267 1.66436C5.9001 0.737309 7.49005 0.169406 9.14012 0.00384823C9.6981 -0.0521361 10.1538 0.407728 10.1538 0.96851C10.1538 1.52929 9.69748 1.97735 9.14108 2.04727C7.89336 2.20406 6.69418 2.6491 5.64091 3.35288C4.30507 4.24545 3.26392 5.51411 2.6491 6.9984C2.03429 8.4827 1.87342 10.116 2.18685 11.6917C2.50028 13.2674 3.27393 14.7148 4.40996 15.8509C5.546 16.9869 6.99339 17.7605 8.56911 18.074C10.1448 18.3874 11.7781 18.2265 13.2624 17.6117C14.7467 16.9969 16.0154 15.9557 16.9079 14.6199C17.6117 13.5666 18.0568 12.3675 18.2135 11.1197C18.2835 10.5633 18.7315 10.107 19.2923 10.107Z"
                    fill={color}
                />
            </Svg>
        </Animated.View>
    );
};

export default LoaderIcon;
