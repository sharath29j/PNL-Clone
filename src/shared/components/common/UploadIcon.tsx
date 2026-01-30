import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../../../styles/theme';

interface UploadIconProps {
    size?: number;
    color?: string;
}

const UploadIcon: React.FC<UploadIconProps> = ({ size = 24, color = colors.primaryBlue }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path fillRule="evenodd" clipRule="evenodd" d="M5.56322 20C4.69988 20 4 19.2713 4 18.3723L4 11.6702C4 11.3001 4.28818 11 4.64368 11C4.99917 11 5.28736 11.3001 5.28736 11.6702L5.28736 18.3723C5.28736 18.531 5.41087 18.6596 5.56322 18.6596L18.4368 18.6596C18.5891 18.6596 18.7126 18.531 18.7126 18.3723L18.7126 11.6702C18.7126 11.3001 19.0008 11 19.3563 11C19.7118 11 20 11.3001 20 11.6702L20 18.3723C20 19.2713 19.3001 20 18.4368 20L5.56322 20Z" fill={color} />
        <Path fillRule="evenodd" clipRule="evenodd" d="M12.0004 14.7695C11.6226 14.7695 11.3164 14.5271 11.3164 14.228L11.3164 5.33108C11.3164 5.03199 11.6226 4.78953 12.0004 4.78953C12.3781 4.78953 12.6843 5.03199 12.6843 5.33108L12.6843 14.228C12.6843 14.5271 12.3781 14.7695 12.0004 14.7695Z" fill={color} />
        <Path fillRule="evenodd" clipRule="evenodd" d="M8.19526 8.80248C7.93491 8.53912 7.93491 8.11212 8.19526 7.84876L12 4L15.8047 7.84876C16.0651 8.11212 16.0651 8.53912 15.8047 8.80248C15.5444 9.06584 15.1223 9.06584 14.8619 8.80248L12 5.90744L9.13807 8.80248C8.87772 9.06584 8.45561 9.06584 8.19526 8.80248Z" fill={color} />
    </Svg>
);

export default UploadIcon;
