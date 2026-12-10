import {
    BoxGeometry,
    BufferGeometry,
    DoubleSide,
    EdgesGeometry,
    Float32BufferAttribute,
    Group,
    LineBasicMaterial,
    LineSegments,
    Mesh,
    MeshBasicMaterial,
    PerspectiveCamera,
    Plane,
    Quaternion,
    Scene,
    SphereGeometry,
    SRGBColorSpace,
    Vector3,
    WebGLRenderer,
} from 'three';

import { isChromatic, type Rgb } from '../color/oklab';
import { CUBE, cubeSurfaceFor, cutCapFor, cutNormal, OK_H, OK_S, positionOf, type GamutModel } from './gamutGeometry';

export type LineColors = { axis: Rgb; edge: Rgb; marker: Rgb };
/** Everything a frame needs; easing and timing live in the caller. */
export type FrameInput = { ry: number; rx: number; tip: number; cut: number };

const TIP = new Quaternion().setFromUnitVectors(new Vector3(1, 1, 1).normalize(), new Vector3(0, 1, 0));
const UPRIGHT = new Quaternion();
const DISTANCE: Record<GamutModel, number> = { oklch: 9, rgb: 7.4 };

const lines = (points: number[], opacity: number) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(points, 3));
    return new LineSegments(g, new LineBasicMaterial({ transparent: true, opacity }));
};

const ring = (r: number, y: number) => {
    const p: number[] = [];
    for (let k = 0; k < 96; k++) {
        const a = (k / 96) * Math.PI * 2;
        const b = ((k + 1) / 96) * Math.PI * 2;
        p.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(b) * r, y, Math.sin(b) * r);
    }
    return p;
};

/** One half of a cut body: the shared surface clipped by its own plane, plus an unclipped cap. */
const half = (sign: 1 | -1) => {
    const group = new Group();
    const world = new Plane();
    const bodyMat = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, clippingPlanes: [world] });
    const capMat = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
    const body = new Mesh(undefined, bodyMat);
    const cap = new Mesh(undefined, capMat);
    group.add(body, cap);
    return { group, body, cap, sign, local: new Plane(), world, mats: [bodyMat, capMat] };
};
type Half = ReturnType<typeof half>;

const setOpacity = (h: Half, opacity: number) => {
    h.group.visible = opacity > 0.01;
    for (const m of h.mats) {
        const transparent = opacity < 1;
        if (m.transparent !== transparent) {
            m.transparent = transparent;
            m.needsUpdate = true;
        }
        m.opacity = opacity;
    }
};

/** Builds a scene for one model on `canvas`. Throws when WebGL is unavailable. */
export const createGamutScene = (canvas: HTMLCanvasElement, model: GamutModel) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.localClippingEnabled = true;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, 1, 0.1, 100);
    const outer = new Group();
    const inner = new Group();
    outer.add(inner);
    scene.add(outer);

    const surface = cubeSurfaceFor(model);
    const keep = half(-1);
    const fly = half(1);
    inner.add(keep.group, fly.group);
    const marker = new Mesh(new SphereGeometry(0.075, 16, 12), new MeshBasicMaterial());
    keep.group.add(marker);
    keep.body.geometry = surface;
    fly.body.geometry = surface;

    const axis =
        model === 'oklch'
            ? lines([0, -OK_H / 2, 0, 0, OK_H / 2, 0], 0.9)
            : lines([-CUBE / 2, -CUBE / 2, -CUBE / 2, CUBE / 2, CUBE / 2, CUBE / 2], 0.9);
    const edge =
        model === 'oklch'
            ? lines(ring(0.32 * OK_S, -OK_H / 2), 0.45)
            : new LineSegments(
                  new EdgesGeometry(new BoxGeometry(CUBE, CUBE, CUBE)),
                  new LineBasicMaterial({ transparent: true, opacity: 0.6 })
              );
    inner.add(axis, edge);

    let normal: Vector3 | null = null;

    const setCutColor = (color: Rgb) => {
        normal = isChromatic(color) ? cutNormal(model, color) : null;
        if (!normal) return;
        const cap = cutCapFor(model, color);
        keep.cap.geometry = cap;
        fly.cap.geometry = cap;
        for (const h of [keep, fly]) h.local.set(normal.clone().multiplyScalar(h.sign), 0);
        marker.position.set(...positionOf(model, color));
    };

    const setLineColors = ({ axis: a, edge: e, marker: m }: LineColors) => {
        (axis.material as LineBasicMaterial).color.setRGB(...a, SRGBColorSpace);
        (edge.material as LineBasicMaterial).color.setRGB(...e, SRGBColorSpace);
        (marker.material as MeshBasicMaterial).color.setRGB(...m, SRGBColorSpace);
    };

    const resize = (width: number, height: number) => {
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        const d = DISTANCE[model] * (width < 420 ? 1.2 : 1);
        camera.position.set(0, d * 0.18, d);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
    };

    const up = new Vector3();
    const q = new Quaternion();

    const render = ({ ry, rx, tip, cut }: FrameInput) => {
        outer.rotation.set(rx, ry, 0);
        inner.quaternion.copy(UPRIGHT).slerp(TIP, model === 'rgb' ? tip : 0);
        const k = normal ? cut : 0;
        // keep's clipping plane stays off while whole, so the body is drawn once
        keep.mats[0].clippingPlanes = k > 0 ? [keep.world] : [];
        keep.cap.visible = k > 0;
        // the color sits on the gamut surface, so the marker would poke through the whole body
        marker.visible = k > 0;
        scene.updateMatrixWorld();
        // world vertical in the inner group's space, so the half flies up even on the tipped cube
        inner.getWorldQuaternion(q).invert();
        up.set(0, 1, 0).applyQuaternion(q);
        fly.group.position.copy(up).multiplyScalar(k * 5.5);
        if (normal) fly.group.position.addScaledVector(normal, k * 0.9);
        setOpacity(fly, k > 0 ? Math.max(0, 1 - Math.max(0, k - 0.45) / 0.55) : 0);
        scene.updateMatrixWorld();
        for (const h of [keep, fly]) h.world.copy(h.local).applyMatrix4(h.body.matrixWorld);
        renderer.render(scene, camera);
    };

    const dispose = () => {
        scene.traverse(o => {
            if (o instanceof Mesh || o instanceof LineSegments) {
                o.geometry?.dispose();
                for (const m of [o.material].flat()) m.dispose();
            }
        });
        renderer.dispose();
    };

    return { setCutColor, setLineColors, resize, render, dispose };
};

export type GamutScene = ReturnType<typeof createGamutScene>;
