"use client";
import { useEffect, useRef, useState } from "react";
function CountUp({ value, suffix = "" }) {
  const [count, setCount] = useState(0);
  const [active, setActive] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!active) return;
    const start = performance.now(),
      duration = 1500;
    let frame;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(
        Number(
          (value * (1 - Math.pow(1 - p, 3))).toFixed(
            Number.isInteger(value) ? 0 : 1,
          ),
        ),
      );
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);
  return (
    <strong ref={ref}>
      {count.toLocaleString("en-IN")}
      {suffix}
    </strong>
  );
}
function CountRange() {
  const [range, setRange] = useState([0, 0]);
  const [active, setActive] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!active) return;
    const start = performance.now(),
      duration = 1500;
    let frame;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1),
        ease = 1 - Math.pow(1 - p, 3);
      setRange([Math.round(24 * ease), Math.round(48 * ease)]);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return (
    <strong ref={ref}>
      {range[0]}–{range[1]}h
    </strong>
  );
}
export default function TrustSection() {
  return (
    <div className="trust">
      <div className="container">
        <p>Built around quality, speed, and a better patient experience.</p>
        <div className="stats">
          <div className="stat">
            <CountUp value={50} suffix="K+" />
            <span>Tests processed</span>
          </div>
          <div className="stat">
            <CountUp value={99.2} suffix="%" />
            <span>Quality score</span>
          </div>
          <div className="stat">
            <CountRange />
            <span>Typical turnaround</span>
          </div>
        </div>
      </div>
    </div>
  );
}
