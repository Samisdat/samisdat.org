import {
    BoxGeometry,
    BufferGeometry,
    DoubleSide,
    EdgesGeometry,
    Float32BufferAttribute,
    Group,
    Line,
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
import { CUBE, cubeSurfaceFor, cutCapFor, cutNormal, OK_H, positionOf, type GamutModel } from './gamutGeometry';
import { createGradientPath } from './gradientPath';

import type { GradientSpace } from '../color/gradient';

export type LineColors = { axis: Rgb; edge: Rgb; marker: Rgb };
/** Everything a frame needs; easing and timing live in the caller. */
export type FrameInput = { ry: number; rx: number; tip: number; cut: number };

const TIP = new Quaternion().setFromUnitVectors(new Vector3(1, 1, 1).normalize(), new Vector3(0, 1, 0));
const UPRIGHT = new Quaternion();
/** Same for both models, so equal heights look equal side by side */
const DISTANCE = 9;
/** Vertical field of view of a square stage, in degrees */
const FOV = 36;

const lines = (points: number[], opacity: number) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(points, 3));
    return new LineSegments(g, new LineBasicMaterial({ transparent: true, opacity }));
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

/** Grey axis for both, edges for the cube. */
const guides = (model: GamutModel) => {
    const axis =
        model === 'oklch'
            ? lines([0, -OK_H / 2, 0, 0, OK_H / 2, 0], 0.9)
            : lines([-CUBE / 2, -CUBE / 2, -CUBE / 2, CUBE / 2, CUBE / 2, CUBE / 2], 0.9);
    const edge =
        model === 'rgb'
            ? new LineSegments(
                  new EdgesGeometry(new BoxGeometry(CUBE, CUBE, CUBE)),
                  new LineBasicMaterial({ transparent: true, opacity: 0.6 })
              )
            : null;
    return { axis, edge };
};

/** Builds a scene for one model on `canvas`. Throws when WebGL is unavailable. */
export const createGamutScene = (canvas: HTMLCanvasElement, model: GamutModel) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.localClippingEnabled = true;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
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

    const { axis, edge } = guides(model);
    inner.add(axis);
    if (edge) inner.add(edge);

    const path = createGradientPath(model);
    path.group.visible = false;
    inner.add(path.group);
    const setPath = (space: GradientSpace, a: Rgb, b: Rgb, longer = false) => {
        path.set(space, a, b, longer);
        path.group.visible = true;
    };
    const setPathAt = path.setAt;

    /** A see-through body, so a path inside stays visible; it no longer hides what lies behind it. */
    const setBodyOpacity = (opacity: number) => {
        const m = keep.mats[0];
        m.transparent = opacity < 1;
        m.opacity = opacity;
        m.depthWrite = opacity === 1;
        m.needsUpdate = true;
    };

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
        (edge?.material as LineBasicMaterial | undefined)?.color.setRGB(...e, SRGBColorSpace);
        (marker.material as MeshBasicMaterial).color.setRGB(...m, SRGBColorSpace);
        path.setRingColor(m);
    };

    /** Without axis and edges: for the poster image, whose lines would not follow the theme. */
    const setLinesVisible = (visible: boolean) => {
        axis.visible = visible;
        if (edge) edge.visible = visible;
    };

    const resize = (width: number, height: number) => {
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // "contain" a square view like the poster image: on a tall stage the vertical fov grows
        camera.fov =
            camera.aspect >= 1 ? FOV : (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / camera.aspect) * 180) / Math.PI;
        camera.position.set(0, DISTANCE * 0.18, DISTANCE);
        camera.lookAt(0, 0, 0);
        // phones frame tighter, set by the stage's CSS so the poster scales along (Stage.tsx)
        camera.zoom = Number(getComputedStyle(renderer.domElement).getPropertyValue('--stage-zoom')) || 1;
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
            if (o instanceof Mesh || o instanceof Line) {
                o.geometry?.dispose();
                for (const m of [o.material].flat()) m.dispose();
            }
        });
        renderer.dispose();
    };

    return { setCutColor, setLineColors, setLinesVisible, setPath, setPathAt, setBodyOpacity, resize, render, dispose };
};

export type GamutScene = ReturnType<typeof createGamutScene>;
