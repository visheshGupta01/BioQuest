"use client";
import {useState} from "react";

const slides = [
  {
    eyebrow: "A smarter standard of care",
    title: "Clarity that helps you move forward.",
    description: "BioQuest Diagnostics is built around one simple promise: make every result accurate, understandable, and useful.",
    points: ["Quality-assured testing", "Secure reporting"],
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85",
    alt: "Modern clinical laboratory"
  },
  {
    eyebrow: "Care that puts people first",
    title: "A better experience at every step.",
    description: "A thoughtful approach helps patients, doctors, and care teams make confident next decisions.",
    points: ["Patient-first service", "Clear, useful results"],
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=85",
    alt: "Healthcare professional reviewing diagnostic information"
  },
  {
    eyebrow: "Technology with purpose",
    title: "Reliable insights, backed by expertise.",
    description: "Our diagnostic approach combines modern laboratory technology with a human approach to care.",
    points: ["Advanced diagnostic technology", "Professional expertise"],
    image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=85",
    alt: "Scientist working with laboratory equipment"
  }
];

export default function AboutCarousel(){
  const [active,setActive]=useState(0);
  const slide=slides[active];
  const previous=()=>setActive((current)=>(current-1+slides.length)%slides.length);
  const next=()=>setActive((current)=>(current+1)%slides.length);
  return <section className="about-carousel-section" id="discover" aria-label="Discover BioQuest">
    <div className="container">
      <div className="carousel-heading">
        <div><div className="eyebrow">Discover BioQuest</div><h2>Confidence in every result.</h2></div>
        <div className="carousel-controls">
          <button type="button" onClick={previous} aria-label="Previous slide">←</button>
          <button type="button" onClick={next} aria-label="Next slide">→</button>
        </div>
      </div>
      <div className="about-carousel" aria-live="polite">\n        <div className="carousel-controls carousel-side-controls">\n          <button type="button" onClick={previous} aria-label="Previous slide">←</button>\n          <button type="button" onClick={next} aria-label="Next slide">→</button>\n        </div>
        <div className="carousel-copy" key={active}>
          <div className="carousel-count">0{active+1} <span>/ 0{slides.length}</span></div>
          <div className="eyebrow">{slide.eyebrow}</div>
          <h3>{slide.title}</h3>
          <p>{slide.description}</p>
          <ul>{slide.points.map((point)=><li key={point}><span>✓</span>{point}</li>)}</ul>
          <a className="btn outline" href="#contact">Get in touch →</a>
        </div>
        <div className="carousel-image" key={slide.image}>
          <img src={slide.image} alt={slide.alt}/>
          <div className="carousel-image-caption">BIOQUEST <span>·</span> DIAGNOSTICS</div>
        </div>
      </div>
      <div className="carousel-pagination" aria-label="Choose a slide">
        {slides.map((item,index)=><button key={item.title} type="button" className={index===active?"active":""} onClick={()=>setActive(index)} aria-label={`Go to slide ${index+1}`} aria-current={index===active?"true":undefined}/>)}
      </div>
    </div>
  </section>;
}
