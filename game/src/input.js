// Keyboard and mouse, unified into one "where does the keeper want to go" state.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.mouseActive = false;
    this.pressedStart = false;
    this.pressedDash = false;
    this.pressedRestart = false;
    this.pressedPause = false;
    this.pressedMute = false;
    this._dashQueued = false;
    this._startQueued = false;
    this._restartQueued = false;
    this._pauseQueued = false;
    this._muteQueued = false;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      switch (event.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.left = true;
          event.preventDefault();
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.right = true;
          event.preventDefault();
          break;
        case 'Space':
          this._dashQueued = true;
          event.preventDefault();
          break;
        case 'Enter':
          this._startQueued = true;
          break;
        case 'KeyR':
          this._restartQueued = true;
          break;
        case 'KeyP':
          this._pauseQueued = true;
          break;
        case 'KeyM':
          this._muteQueued = true;
          break;
        default:
          break;
      }
    });
    window.addEventListener('keyup', (event) => {
      switch (event.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.right = false;
          break;
        default:
          break;
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseActive = true;
      this._startQueued = true;
    });
  }

  // Edge-triggered actions are consumed once per frame by the game loop.
  consume() {
    this.pressedDash = this._dashQueued;
    this.pressedStart = this._startQueued;
    this.pressedRestart = this._restartQueued;
    this.pressedPause = this._pauseQueued;
    this.pressedMute = this._muteQueued;
    this._dashQueued = false;
    this._startQueued = false;
    this._restartQueued = false;
    this._pauseQueued = false;
    this._muteQueued = false;
  }

  moveDirection() {
    if (this.left && !this.right) return -1;
    if (this.right && !this.left) return 1;
    return 0;
  }
}
