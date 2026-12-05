"use client";

import { useEffect } from "react";

const cardStyles = `
  :where(.sib-form-message-panel) {
    display: none;
  }
  :where(.sib-form-message-panel .sib-notification__icon) {
    width: 20px;
    height: 20px;
  }
  .sib-form, #sib-form-container, #sib-container {
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 auto !important;
    max-width: fit-content !important;
    box-shadow: none !important;
  }
  .entry__error {
    font-family: Helvetica, sans-serif;
    font-size: 13px;
    text-align: left;
    color: #661d1d;
    background-color: #ffeded;
    border: 2px solid #ff4949;
    padding: 5px;
    margin-top: -10px;
    display: none;
  }
  .sib-form-message-panel {
    width: 320px;
    margin: 0 auto 20px auto;
    border: 4px solid #000 !important;
    box-shadow: 8px 8px 0 #000;
    font-weight: bold;
    border-radius: 0 !important;
  }
  .card {
    width: 320px;
    padding: 30px;
    background: #ffffff;
    border: 8px solid #000;
    box-shadow: 15px 15px 0 #000;
    transform: rotate(-2deg);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    text-align: left;
  }
  .card:active { animation: shake 0.5s ease-in-out; }
  .card:hover { transform: rotate(0deg) scale(1.02); box-shadow: 20px 20px 0 #000; }
  .banner {
    position: absolute;
    top: 3px;
    right: -95px;
    background: #000;
    color: #fff;
    padding: 15px;
    width: 350px;
    text-align: center;
    transform: rotate(45deg);
    font-weight: bold;
    font-size: 18px;
    letter-spacing: 2px;
    overflow: hidden;
    transition: background 0.5s ease;
  }
  .banner-text {
    display: inline-block;
    transition: opacity 0.5s ease, transform 0.5s ease;
    width: 100%;
    position: absolute;
    left: 13%;
    top: 50%;
    transform: translateY(-50%);
    cursor: none;
  }
  .banner:hover .banner-text:first-child { opacity: 0; transform: translateY(-100%); }
  .banner:hover .banner-text:last-child { opacity: 1; transform: translateY(-40%); }
  .banner-text:last-child { opacity: 0; transform: translateY(60%); }
  .banner:hover { background: #7F11E0; }
  .card__title {
    font-size: 24px;
    font-weight: 700;
    color: #000;
    text-transform: uppercase;
    margin-bottom: 10px;
    display: block;
    border-bottom: 2px solid #000;
    width: 50%;
  }
  .card__subtitle {
    font-size: 16px;
    line-height: 1.4;
    color: #333;
    margin-bottom: 20px;
    padding-bottom: 10px;
  }
  .card__form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .card__form input[type="email"],
  .card__form input[type="text"]#EMAIL {
    padding: 12px !important;
    border: 4px solid #000 !important;
    border-radius: 0 !important;
    font-size: 16px !important;
    font-family: "Proxima Nova", sans-serif !important;
    transition: all 0.3s ease;
    background-color: #fff !important;
    color: #000 !important;
    width: 100%;
    box-sizing: border-box;
    height: auto !important;
  }
  .card__form input:focus { outline: none; transform: scale(1.05); }
  @keyframes shake {
    0% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    50% { transform: translateX(5px); }
    75% { transform: translateX(-5px); }
    100% { transform: translateX(0); }
  }
  .hacker-button {
    position: relative;
    padding: 15px 30px;
    font-family: "Courier New", monospace;
    font-size: 20px;
    text-transform: uppercase;
    color: #ffcc00;
    background: #000;
    border: 2px solid #7F11E0;
    border-radius: 5px;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.3s ease;
    z-index: 1;
    width: 100%;
  }
  .hacker-button::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(120deg, transparent, rgba(255, 204, 0, 0.3), transparent);
    animation: scan 2s linear infinite;
  }
  .hacker-button::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle, rgba(255, 204, 0, 0.2) 10%, transparent 11%),
      radial-gradient(circle at 70% 30%, rgba(255, 204, 0, 0.15) 8%, transparent 9%),
      radial-gradient(circle at 20% 80%, rgba(255, 204, 0, 0.25) 7%, transparent 8%);
    background-size: 20px 20px, 25px 25px, 15px 15px;
    opacity: 0;
    transition: opacity 0.3s ease;
    animation: spot-shift 3s infinite ease-in-out;
  }
  .hacker-button .overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at center, rgba(255, 204, 0, 0.1) 0%, transparent 70%);
    opacity: 0;
    z-index: -1;
    animation: pulse 3s infinite ease-in-out;
  }
  .particles {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }
  .particle {
    position: absolute;
    width: 5px;
    height: 5px;
    background: #7F11E0;
    border-radius: 50%;
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .particle-1 { top: 15%; left: 25%; animation: particle-move-1 1.8s infinite; }
  .particle-2 { top: 35%; left: 65%; animation: particle-move-2 2.2s infinite; }
  .particle-3 { top: 55%; left: 45%; animation: particle-move-3 1.6s infinite; }
  .particle-4 { top: 75%; left: 15%; animation: particle-move-4 2s infinite; }
  .particle-5 { top: 25%; left: 85%; animation: particle-move-5 2.1s infinite; }
  .hacker-button:hover {
    box-shadow: 0 0 20px #ffcc00, 0 0 40px #ffcc00, inset 0 0 10px #ffcc00;
    transform: translateY(-5px) scale(1.05);
    color: #fff;
    animation: pounce 0.2s infinite;
  }
  .hacker-button:hover::after,
  .hacker-button:hover .overlay { opacity: 1; }
  .hacker-button:hover .particle { opacity: 0.8; }
  .hacker-button:active {
    transform: scale(0.95);
    box-shadow: 0 0 10px #ffcc00;
    animation: none;
  }
  .hacker-button span {
    position: relative;
    display: inline-block;
    transition: transform 0.1s;
  }
  .hacker-button:hover span {
    animation: glitch-text 0.3s linear infinite, claw-scratch 1s infinite;
  }
  .hacker-button .border-anim {
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    border: 2px dashed #ffcc00;
    opacity: 0.6;
    animation: border-leap 2s infinite linear;
  }
  @keyframes scan {
    0% { transform: translateX(-100%) skewX(15deg); }
    100% { transform: translateX(200%) skewX(-15deg); }
  }
  @keyframes glitch-text {
    0% { transform: translate(0); }
    20% { transform: translate(-3px, 2px); }
    40% { transform: translate(-2px, -3px); }
    60% { transform: translate(3px, 1px); }
    80% { transform: translate(2px, -2px); }
    100% { transform: translate(0); }
  }
  @keyframes spot-shift {
    0% { transform: translate(0, 0); }
    50% { transform: translate(5px, -5px); }
    100% { transform: translate(0, 0); }
  }
  @keyframes pulse {
    0% { transform: scale(0.9); opacity: 0; }
    50% { transform: scale(1.3); opacity: 0.4; }
    100% { transform: scale(0.9); opacity: 0; }
  }
  @keyframes pounce {
    0% { transform: translateY(-5px) scale(1.05); }
    50% { transform: translateY(-7px) scale(1.06); }
    100% { transform: translateY(-5px) scale(1.05); }
  }
  @keyframes claw-scratch {
    0% { opacity: 1; }
    15% { opacity: 0.8; transform: skewX(5deg); }
    30% { opacity: 1; transform: skewX(-5deg); }
    45% { opacity: 0.7; }
    60% { opacity: 1; }
    100% { opacity: 1; }
  }
  @keyframes border-leap {
    0% { transform: scale(1) translateX(10%); }
    40% { transform: scale(1) translateX(20%); }
    60% { transform: scale(1) translateX(35%); }
    100% { transform: scale(1) translateX(100%); }
  }
  @keyframes particle-move-1 {
    0% { transform: translate(0, 0); opacity: 0.8; }
    50% { transform: translate(12px, -8px); opacity: 0.4; }
    100% { transform: translate(-6px, 4px); opacity: 0.8; }
  }
  @keyframes particle-move-2 {
    0% { transform: translate(0, 0); opacity: 0.8; }
    50% { transform: translate(-10px, 6px); opacity: 0.5; }
    100% { transform: translate(5px, -12px); opacity: 0.8; }
  }
  @keyframes particle-move-3 {
    0% { transform: translate(0, 0); opacity: 0.8; }
    50% { transform: translate(7px, 10px); opacity: 0.6; }
    100% { transform: translate(-7px, -5px); opacity: 0.8; }
  }
  @keyframes particle-move-4 {
    0% { transform: translate(0, 0); opacity: 0.8; }
    50% { transform: translate(-12px, -10px); opacity: 0.4; }
    100% { transform: translate(6px, 8px); opacity: 0.8; }
  }
  @keyframes particle-move-5 {
    0% { transform: translate(0, 0); opacity: 0.8; }
    50% { transform: translate(10px, -7px); opacity: 0.5; }
    100% { transform: translate(-5px, 6px); opacity: 0.8; }
  }
`;

export default function NewsletterCard() {
  useEffect(() => {
    window.REQUIRED_CODE_ERROR_MESSAGE = "Please choose a country code";
    window.LOCALE = "en";
    window.EMAIL_INVALID_MESSAGE = window.SMS_INVALID_MESSAGE =
      "The information provided is invalid. Please review the field format and try again.";
    window.REQUIRED_ERROR_MESSAGE = "This field cannot be left blank. ";
    window.GENERIC_INVALID_MESSAGE =
      "The information provided is invalid. Please review the field format and try again.";
    window.INVALID_NUMBER = "The information provided is invalid. Please review the field format and try again.";
    window.INVALID_DATE = "Please enter a valid date";
    window.REQUIRED_MULTISELECT_MESSAGE = "Please select at least 1 option";
    window.translation = {
      common: {
        selectedList: "{quantity} list selected",
        selectedLists: "{quantity} lists selected",
        selectedOption: "{quantity} selected",
        selectedOptions: "{quantity} selected",
      },
    };
    window.AUTOHIDE = Boolean(0);

    const cssId = "sib-styles-css";
    let linkEl = document.getElementById(cssId);
    if (!linkEl) {
      linkEl = document.createElement("link");
      linkEl.id = cssId;
      linkEl.rel = "stylesheet";
      linkEl.href = "https://sibforms.com/forms/end-form/build/sib-styles.css";
      document.head.appendChild(linkEl);
    }

    const scriptId = "sib-main-js";
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const scriptEl = document.createElement("script");
    scriptEl.id = scriptId;
    scriptEl.src = "https://sibforms.com/forms/end-form/build/main.js";
    scriptEl.async = true;
    document.body.appendChild(scriptEl);

    return () => {
      const s = document.getElementById(scriptId);
      if (s) s.remove();
    };
  }, []);

  return (
    <>
      <style>{cardStyles}</style>
      <div className="sib-form">
        <div id="sib-form-container" className="sib-form-container">
          <div
            id="error-message"
            className="sib-form-message-panel"
            style={{
              fontFamily: "Helvetica, sans-serif",
              fontSize: "14px",
              textAlign: "left",
              color: "#661d1d",
              backgroundColor: "#ffeded",
              padding: "12px",
            }}
          >
            <div className="sib-form-message-panel__text sib-form-message-panel__text--center">
              <svg viewBox="0 0 512 512" className="sib-icon sib-notification__icon">
                <path d="M256 40c118.621 0 216 96.075 216 216 0 119.291-96.61 216-216 216-119.244 0-216-96.562-216-216 0-119.203 96.602-216 216-216m0-32C119.043 8 8 119.083 8 256c0 136.997 111.043 248 248 248s248-111.003 248-248C504 119.083 392.957 8 256 8zm-11.49 120h22.979c6.823 0 12.274 5.682 11.99 12.5l-7 168c-.268 6.428-5.556 11.5-11.99 11.5h-8.979c-6.433 0-11.722-5.073-11.99-11.5l-7-168c-.283-6.818 5.167-12.5 11.99-12.5zM256 340c-15.464 0-28 12.536-28 28s12.536 28 28 28 28-12.536 28-28-12.536-28-28-28z" />
              </svg>
              <span className="sib-form-message-panel__inner-text">
                Your subscription could not be saved. Please try again.
              </span>
            </div>
          </div>

          <div
            id="success-message"
            className="sib-form-message-panel"
            style={{
              fontFamily: "Helvetica, sans-serif",
              fontSize: "14px",
              textAlign: "left",
              color: "#085229",
              backgroundColor: "#e7faf0",
              padding: "12px",
            }}
          >
            <div className="sib-form-message-panel__text sib-form-message-panel__text--center">
              <svg viewBox="0 0 512 512" className="sib-icon sib-notification__icon">
                <path d="M256 8C119.033 8 8 119.033 8 256s111.033 248 248 248 248-111.033 248-248S392.967 8 256 8zm0 464c-118.664 0-216-96.055-216-216 0-118.663 96.055-216 216-216 118.664 0 216 96.055 216 216 0 118.663-96.055 216-216 216zm141.63-274.961L217.15 376.071c-4.705 4.667-12.303 4.637-16.97-.068l-85.878-86.572c-4.667-4.705-4.637-12.303.068-16.97l8.52-8.451c4.705-4.667 12.303-4.637 16.97.068l68.976 69.533 163.441-162.13c4.705-4.667 12.303-4.637 16.97.068l8.451 8.52c4.668 4.705 4.637 12.303-.068 16.97z" />
              </svg>
              <span className="sib-form-message-panel__inner-text">
                Your subscription to HI News Letter has been successful.
              </span>
            </div>
          </div>

          <div id="sib-container">
            <div className="card">
              <div className="banner">
                <span className="banner-text">SUBSCRIBE</span>
                <span className="banner-text">JOIN US</span>
              </div>
              <span className="card__title">House of Ideas Newsletter</span>
              <p className="card__subtitle">
                subscribe to our news letter so you can Get the lasatest updates about upcoming events and workshops.
              </p>

              <form
                id="sib-form"
                className="card__form"
                method="POST"
                action="https://2efd53fa.sibforms.com/serve/MUIFAG6CgltgxI1MwpgVABHhTbTEJ3AWkUyiIROyoK-jJnzNnDkXaC2qTNi2gerhA9AN8WDQDRAI3mJMMuF9FaMTf0os6bTj2YDKrN9vQfNfrSinpMyHPfhbAzK8iSfYQ-ai-4wjVFHvWxD0DTz3WNKJavYS-iKzP96JsXtI0keAPtLPTsQQ3qdVOuQMV2FRpApAuCsIVrW-31oBnQ=="
                data-type="subscription"
              >
                <div className="sib-input sib-form-block" style={{ padding: 0, margin: 0 }}>
                  <div className="form__entry entry_block">
                    <div className="entry__field" style={{ border: "none", background: "transparent", margin: 0 }}>
                      <input
                        className="input"
                        type="email"
                        id="EMAIL"
                        name="EMAIL"
                        autoComplete="off"
                        placeholder="Your Email"
                        data-required="true"
                        required
                      />
                    </div>
                    <label className="entry__error entry__error--primary"></label>
                  </div>
                </div>

                <button className="hacker-button sib-form-block__button-with-loader" form="sib-form" type="submit">
                  <span>Subscribe</span>
                  <div className="overlay"></div>
                  <div className="border-anim"></div>
                  <div className="particles">
                    <div className="particle particle-1"></div>
                    <div className="particle particle-2"></div>
                    <div className="particle particle-3"></div>
                    <div className="particle particle-4"></div>
                    <div className="particle particle-5"></div>
                  </div>
                </button>

                <input
                  type="text"
                  name="email_address_check"
                  defaultValue=""
                  className="input--hidden"
                  style={{ display: "none" }}
                />
                <input type="hidden" name="locale" value="en" />
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}