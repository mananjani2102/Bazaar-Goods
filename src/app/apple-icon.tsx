import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#171717',
          borderRadius: 36,
        }}
      >
        <div
          style={{
            width: 52,
            height: 28,
            borderTop: '11px solid #ffffff',
            borderLeft: '11px solid #ffffff',
            borderRight: '11px solid #ffffff',
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            marginBottom: -4,
          }}
        />
        <div
          style={{
            width: 96,
            height: 76,
            backgroundColor: '#ffffff',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              backgroundColor: '#1E4D40',
              borderRadius: 5,
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
