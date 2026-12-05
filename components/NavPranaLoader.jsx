"use client";

import Image from "next/image";
import "./NavPranaLoader.css";
import Logo from "../src/assets/Ghee package design-c.svg";

export default function NavPranaLoader() {
  return (
    <div className="loader-wrapper" role="status" aria-label="Loading">
      <div className="foliage-container">
        {/* two slow gold rings turning against each other */}
        <span className="np-loader-ring" aria-hidden="true" />
        <span className="np-loader-ring np-loader-ring--inner" aria-hidden="true" />

        <div className="center-text">
          <Image src={Logo} alt="NavPrana Organics" />
        </div>

        <span className="np-loader-dot np-loader-dot--1" aria-hidden="true" />
        <span className="np-loader-dot np-loader-dot--2" aria-hidden="true" />
        <span className="np-loader-dot np-loader-dot--3" aria-hidden="true" />
      </div>
    </div>
  );
}
