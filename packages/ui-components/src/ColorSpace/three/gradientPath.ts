import {
    BufferAttribute,
    CatmullRomCurve3,
    Group,
    LinearSRGBColorSpace,
    Mesh,
    MeshBasicMaterial,
    SphereGeometry,
    SRGBColorSpace,
    TubeGeometry,
    Vector3,
} from 'three';

import { labAt, type GradientSpace } from '../color/gradient';
import { clamp01, linearToSrgb, oklabToLinearSrgb, type Lab, type Rgb } from '../color/oklab';
import { cubePos, labPos, type GamutModel } from './gamutGeometry';

const SEGMENTS = 64;
const RADIAL = 8;
const RADIUS = 0.06;

/** Where a mixed color sits in the body, and its linear color. */
const place = (model: GamutModel, lab: Lab) => {
    const linear = oklabToLinearSrgb(lab);
    const pos = model === 'rgb' ? cubePos(linear.map(x => linearToSrgb(clamp01(x))) as Rgb) : labPos(lab);
    return { pos: new Vector3(...pos), color: linear.map(clamp01) as Rgb };
};

/**
 * The way a gradient takes through a body: a tube colored with the mixed colors, a dot at each end
 * and one more at `at`, the share of the way already done. In the cube the sRGB coordinates place
 * it, in the OK body the OKLab ones.
 */
export const createGradientPath = (model: GamutModel) => {
    const group = new Group();
    // drawn after the see-through body and over it, so the way stays crisp inside
    const onTop = { transparent: true, depthTest: false };
    const tube = new Mesh(undefined, new MeshBasicMaterial({ vertexColors: true, ...onTop }));
    const ends = [0, 1].map(
        () => new Mesh(new SphereGeometry(RADIUS * 2.4, 16, 12), new MeshBasicMaterial({ ...onTop }))
    );
    // larger than the ends, with a ring in the line color, so it reads as the moving one
    const dot = new Mesh(new SphereGeometry(RADIUS * 3.2, 20, 14), new MeshBasicMaterial({ ...onTop }));
    const ring = new Mesh(new SphereGeometry(RADIUS * 4, 20, 14), new MeshBasicMaterial({ ...onTop }));
    ring.renderOrder = 2;
    dot.renderOrder = 3;
    const marker = new Group();
    marker.add(ring, dot);
    marker.visible = false;
    for (const m of [tube, ...ends]) m.renderOrder = 1;
    group.add(tube, ...ends, marker);
    let mix: ((t: number) => Lab) | null = null;

    const set = (space: GradientSpace, a: Rgb, b: Rgb, longer = false) => {
        mix = t => labAt(space, a, b, t, longer);
        const samples = Array.from({ length: SEGMENTS + 1 }, (_, i) => place(model, mix!(i / SEGMENTS)));
        tube.geometry.dispose();
        const geometry = new TubeGeometry(new CatmullRomCurve3(samples.map(s => s.pos)), SEGMENTS, RADIUS, RADIAL);
        // TubeGeometry lays out (SEGMENTS + 1) rings of (RADIAL + 1) vertices
        const colors = samples.flatMap(s => Array.from({ length: RADIAL + 1 }, () => s.color).flat());
        geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
        tube.geometry = geometry;
        [a, b].forEach((c, i) => {
            ends[i].position.copy(samples[i * SEGMENTS].pos);
            (ends[i].material as MeshBasicMaterial).color.setRGB(...c, SRGBColorSpace);
        });
    };

    /** The moving dot at `t` along the way; hidden for undefined. */
    const setAt = (t: number | undefined) => {
        marker.visible = t !== undefined && mix !== null;
        if (t === undefined || !mix) return;
        const { pos, color } = place(model, mix(t));
        marker.position.copy(pos);
        (dot.material as MeshBasicMaterial).color.setRGB(...color, LinearSRGBColorSpace);
    };

    const setRingColor = (c: Rgb) => (ring.material as MeshBasicMaterial).color.setRGB(...c, SRGBColorSpace);

    return { group, set, setAt, setRingColor };
};
