import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};

export const contentType = 'image/png';

export default function Icon() {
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
          borderRadius: 6,
          position: 'relative',
        }}
      >
        <div
          style={{
            width: 10,
            height: 6,
            borderTop: '2.5px solid #ffffff',
            borderLeft: '2.5px solid #ffffff',
            borderRight: '2.5px solid #ffffff',
            borderTopLeftRadius: 5,
            borderTopRightRadius: 5,
            marginBottom: -1,
          }}
        />
        <div
          style={{
            width: 18,
            height: 14,
            backgroundColor: '#ffffff',
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              backgroundColor: '#1E4D40',
              borderRadius: 1,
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
