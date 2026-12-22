import { useEffect, useRef } from 'react';
import { createSimRoom } from '../../lab-kit/sim-room.js';

/* 공통 실험 키트(src/lab-kit)로 만든 단원을 React 화면 안에 띄웁니다. */
function SimLab({ module, hideResults }) {
  const ref = useRef(null);
  const room = useRef(null);

  useEffect(() => {
    room.current = createSimRoom(ref.current, { modules: [module], tabs: false, predict: hideResults });
    return () => room.current?.destroy();
  }, [module]);

  useEffect(() => {
    room.current?.setPredict(hideResults);
  }, [hideResults]);

  return <div ref={ref} />;
}

export { SimLab };
