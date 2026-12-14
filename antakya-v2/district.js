import * as T from './vendor/three.module.min.js'

// Architectural miniatures, built in metres around the pitch. One batch per shape.
export function district(scene, box, oval, glow, venue, stage, intro) {
  let seed = 713
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const choose = (a) => a[Math.floor(rand() * a.length)]
  const night = venue === 2,
    market = venue === 1
  const vec = (...v) => new T.Vector3(...v)
  function mesh(geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    scene.add(m)
    return m
  }
  const light = new T.DirectionalLight(
    night ? 0xffddaa : 0xffcf89,
    night ? 1.3 : 2.5,
  )
  light.position.set(-54, market ? 64 : 35, -36)
  light.castShadow = true
  Object.assign(light.shadow.camera, {
    left: -63,
    right: 63,
    top: 60,
    bottom: -53,
    near: 1,
    far: 210,
  })
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.bias = -0.00035
  light.shadow.normalBias = 0.045
  scene.add(
    light,
    new T.HemisphereLight(
      night ? 0xabc8ff : 0xfff3ec,
      night ? 0x7677bc : 0xb399ba,
      night ? 1.35 : 1.67,
    ),
  )
  scene.fog = new T.FogExp2(
    night ? 0x655188 : market ? 0xffdfbe : 0xffb792,
    night ? 0.006 : 0.005,
  )
  const sky = mesh(
    new T.SphereGeometry(325, 40, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        top: {
          value: new T.Color(night ? 0x09123a : market ? 0x329dc8 : 0x4374a0),
        },
        bottom: {
          value: new T.Color(night ? 0xf28583 : market ? 0xffefc7 : 0xff9a70),
        },
        mid: {
          value: new T.Color(night ? 0x594381 : market ? 0x91d4e2 : 0xffcf9b),
        },
      },
      vertexShader:
        'varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 top,bottom,mid;
    void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
    vec3 c=mix(bottom,mid,smoothstep(.0,.21,h));
    c=mix(c,top,smoothstep(.15,.52,h));
    float dist=distance(d,normalize(vec3(-.26,.171,-1.)));
    c+=vec3(1.,.65,.27)*(.26*exp(-dist*7.)+2.*(1.-smoothstep(.043,.045,dist)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -1
  // Irregular receding ridgelines, with a broken stone wall on the last spur.
  for (let layer = 0; layer < 3; layer++) {
    const z = -170 + layer * 33
    const geometry = new T.BufferGeometry(),
      vertices = [],
      indices = []
    for (let i = 0; i <= 140; i++) {
      const x = i * 3 - 210
      const y =
        (night ? 17 : 10) +
        Math.cos(x * 0.036 + layer) * 6 +
        Math.sin(x * 0.071 + layer) * 3 +
        rand() * 2.3 +
        (2 - layer) * 4 +
        Math.max(0, x * 0.17)
      vertices.push(x, y, z, x, -5, z + 12)
      if (i)
        indices.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1)
      if (layer === 2 && x >= 12 && x <= 78) {
        box(x, y - 1, z, 3.1, 5, 2, 0xa8745d)
        if (i % 4 === 0) box(x, y + 1, z, 3.2, 5, 3, 0xad7359)
      }
    }
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geometry.setIndex(indices)
    mesh(
      geometry,
      new T.MeshBasicMaterial({
        color: (night
          ? [0x584774, 0x433a63, 0x292f54]
          : [0xc18589, 0x926b83, 0x665575])[layer],
        side: T.DoubleSide,
      }),
    )
  }
  box(0, -2.25, 0, 340, 1.5, 310, night ? 0x253041 : 0xb38b5b)
  for (const k of [-1, 1]) {
    box(k * 49, -0.72, 0, 8, 1.3, 60, night ? 0x40415c : 0xb9976a)
    for (let j = -28; j < 30; j += 3)
      box(k * 46, 0.4, j, 0.14, 0.96, 2.92, 0x684439)
  }
  const tile = [0xb94326, 0xd26536, 0x903727, 0xb45231]
  const stone = [0xffdb9c, 0xf1ae72, 0xffe0b5, 0xd9986a, 0xe9bf98]
  function roof(x, y, z, w, d) {
    for (const k of [-1, 1])
      box(
        x + k * w * 0.26,
        y + 0.66,
        z,
        w * 0.59,
        0.44,
        d + 1,
        choose(tile),
        -k * 0.3,
      )
    box(x, y + 1.38, z, 0.42, 0.42, d + 1, 0xaa4325)
  }
  function tree(x, z, h, base = 0) {
    box(x, base + h * 0.25, z, 0.36, h * 0.5, 0.38, 0x63402e)
    if (rand() < 0.32)
      oval(x, base + h * 0.78, z, h * 0.26, h * 1.35, h * 0.26, 0x164440)
    else
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4
        oval(
          x + Math.sin(a) * h * 0.21,
          base + h * (0.59 + rand() * 0.3),
          z + Math.cos(a) * h * 0.2,
          h * 0.52,
          h * 0.51,
          h * 0.56,
          choose([0x306549, 0x618240, 0x385c32, 0x597632]),
        )
      }
  }
  for (let i = 0; i < 68; i++) {
    const x = (i % 34) * 5 - 82,
      z = i < 34 ? -91 : -76,
      h = 3 + rand() * 6 + Math.max(0, x * 0.12) + (i < 34 ? 5 : 0)
    box(x, h / 2, z, 5.1, h, 6, choose(stone))
    roof(x, h, z, 5, 6)
    for (let j = 1; j < h; j += 2.5)
      for (const r of [-1, 1]) {
        const f = night || rand() < 0.33 ? glow : box
        f(x + r, j, z + 3.05, 0.74, 1.16, 0.1, f === box ? 0x4f5361 : 0xffc272)
      }
    if (rand() < 0.32) tree(x, -70, 7 + rand() * 6)
  }
  function arch(x, y, z, r, c, depth) {
    for (let j = 0; j < 19; j++) {
      const a = ((j + 0.5) * Math.PI) / 19
      box(
        x + r * Math.cos(a),
        y + r * Math.sin(a),
        z,
        0.72,
        r * 0.176,
        depth,
        c,
        a,
      )
    }
  }
  if (venue === 0) {
    // Each course has its own joints and a slightly projecting coping.
    for (const z of [-29.1, -65.4])
      for (let row = 0; row < 4; row++) {
        for (let j = -28; j < 28; j++) {
          const x = j * 2.4 + (row % 2) * 1.2
          box(
            x,
            -0.83 + row * 0.435,
            z,
            2.36,
            0.418,
            row === 3 ? 1.65 : 1.32,
            [0x976b59, 0xb88269, 0xc99a77, 0xe5bc8d][(j + 28 + row) % 4],
          )
        }
      }
    for (let j = -10; j < 10; j++) {
      box(j * 6, 1.4, -65, 0.38, 2.7, 0.36, 0x3a3f42)
      glow(j * 6, 2.98, -65, 0.62, 0.83, 0.64, 0xffecb5)
    }
    // River with gold ripples and curved cut-stone bridge.
    box(0, -1.55, -49, 220, 1, 42, 0x29838b)
    for (let i = 0; i < 620; i++) {
      const x = rand() * 130 - 65,
        z = -31 - rand() * 36
      const shine = Math.abs(x + 9) < rand() * 10
      ;(shine ? glow : box)(
        x,
        -1.02,
        z,
        0.5 + rand() * 3,
        0.03,
        0.08 + rand() * 0.2,
        shine ? 0xffcb77 : choose([0x3a9ba2, 0x77b7b2, 0x186474]),
      )
    }
    box(0, -0.5, -69, 210, 4, 3, 0x8b6758)
    for (let x = -82; x < 86; x += 4)
      if (rand() < 0.77) tree(x, -65, 4 + rand() * 6)
    for (let i = 0; i < 6; i++) {
      const x = 5 + i * 10,
        z = -50 + i * 1.1
      arch(x, -1, z, 4.6, 0xffce94, 4)
      for (let j = 0; j < 21; j++) {
        const a = ((j + 0.5) * Math.PI) / 21
        box(
          x + 4.52 * Math.cos(a),
          -1 + 4.52 * Math.sin(a),
          z + 2.08,
          j === 10 ? 1.24 : 0.85,
          0.647,
          0.34,
          j % 3 ? 0xf0bd8d : 0xe0a377,
          a,
        )
      }
      for (let j = 0; j < 7; j++)
        box(
          x - 5,
          0.1 + 0.69 * j,
          z + 2.1,
          1.75 - j * 0.107,
          0.657,
          0.72,
          0xbd886a,
        )
      for (let j = -5; j <= 5; j++) {
        const y = Math.sqrt(Math.max(0, 20 - j * j)) - 1
        box(x + j, (y + 5) / 2, z, 1.04, 5 - y, 3.84, 0xc48e69)
      }
      box(x, 5, z, 10.1, 0.6, 4.6, 0xf5c496)
      for (let n = -4; n < 6; n++)
        box(x + n - 0.5, 5.5, z + 1.94, 0.97, 0.49, 0.64, 0xebbc87)
      box(x - 5, 6.1, z, 0.4, 2.1, 0.4, 0x604537)
      glow(x - 5, 7.25, z, 0.76, 0.82, 0.76, 0xffec9e)
    }
    for (let i = -48; i < 50; i += 4) {
      box(i, 0.5, -28, 0.25, 1.3, 0.25, 0x735342)
      if (Math.abs(i) > 18) tree(i, -29, 5 + rand() * 6)
    }
    box(0, 0.87, -28, 100, 0.12, 0.16, 0x7f5b42)
  }
  if (market) {
    // Stepped courtyard street, striped awnings, recessed doors and wooden shutters.
    for (let i = -6; i <= 6; i++) {
      const x = i * 9,
        z = -35 - rand() * 4,
        h = i % 3 === 0 ? 13 : 9
      const wall = choose(stone)
      box(x, h * 0.5, z - 0.79, 8.95, h, 7.42, wall)
      box(x, (h + 5.4) / 2, z + 3.7, 8.95, h - 5.4, 1.6, wall)
      for (let k of [-1, 1])
        for (let r = 0; r < 9; r++) {
          box(
            x + 3.24 * k,
            0.3 + r * 0.6,
            z + 3.74,
            2.43,
            0.581,
            1.58 + (r % 3) * 0.057,
            r % 2 ? wall : 0xe5b98a,
          )
          box(x + 2 * k, 3.06, z + 4.5, 0.96, 0.3, 1.28, 0xe9c89c)
        }
      // A vaulted opening with a deep return and a recessed plank door.
      for (let j = -9; j <= 9; j++) {
        const u = j * 0.21,
          h0 = 3 + Math.sqrt(Math.max(0, 4 - u * u))
        box(x + u, (h0 + 5.4) * 0.5, z + 3.7, 0.215, 5.42 - h0, 1.57, wall)
      }
      for (let j = -4; j <= 4; j++) {
        box(x + j * 0.383, 1.52, z + 3.27, 0.364, 3.05, 0.28, 0x634333)
      }
      roof(x, h, z, 9, 9)

      const wood = choose([0x166264, 0x67382a, 0x375268])
      box(x, 1.6, z + 3.08, 3.7, 3.2, 0.28, wood)
      oval(x, 3.1, z + 3.16, 3.7, 3.7, 0.3, wood)
      arch(x, 3, z + 4, 2, 0xffe3bd, 2.12)
      for (const k of [-1, 1]) {
        box(x + k * 2, 1.5, z + 4.82, 0.7, 3, 0.55, 0xffe3bd)
        box(x + k * 0.21, 1.7, z + 3.48, 0.13, 0.5, 0.13, 0xe6bc66)
        for (let j = 7; j < h; j += 3.6) {
          box(x + k * 2, j, z + 4.65, 1.45, 2.35, 0.25, 0x304659)
          box(x + k * 2, j, z + 4.83, 0.08, 2.35, 0.1, 0xffdda1)
          for (const l of [-1, 1])
            box(x + k * 2 + l * 1.18, j, z + 4.74, 0.73, 2.35, 0.28, wood)
          box(x + k * 2, j - 1.2, z + 4.82, 3.4, 0.21, 0.72, 0x825039)
        }
      }
      if (i % 3 !== 0)
        for (let j = -5; j <= 5; j++) {
          const c = j % 2 ? 0xffe5bc : i % 2 ? 0xb7412d : 0x1b7979
          box(x + j * 0.72, 5.45, z + 6.25, 0.73, 0.17, 3.6, c, 0, 0.27)
          box(x + j * 0.72, 4.74, z + 7.96, 0.73, 0.58, 0.16, c)
        }
      if (i % 2 === 0) tree(x + 4.5, -28, 7)
      else
        for (let j = 0; j < 4; j++) {
          box(x + 3, 1 + j * 0.36, -29, 1.6, 0.28, 1, 0x8a5532)
          oval(x + 3.1, 2.45, -29, 1.54, 0.65, 1.1, 0xf78425)
        }
    }
    for (let i = -20; i <= 20; i++) {
      const x = i * 2
      box(x, 10 + 0.005 * x * x, -29, 2.1, 0.09, 0.08, 0x593434, 0.01 * x)
      glow(x, 9.7 + 0.005 * x * x, -29, 0.34, 0.48, 0.34, 0xffed98)
    }
  }
  if (night) {
    // A sloped hillside in front of the distant ridges, with terraces and warm windows.
    const slope = new T.PlaneGeometry(205, 61, 42, 15)
    slope.rotateX(-Math.PI / 2)
    const p = slope.attributes.position
    function height(x, z) {
      return (
        4 +
        (0.5 + 0.5 * Math.cos(x * 0.068)) * 7 +
        Math.max(0, (-z + 24) * 0.39) +
        Math.max(0, x * 0.106)
      )
    }
    for (let i = 0; i < p.count; i++)
      p.setY(i, height(p.getX(i), p.getZ(i)) + rand() * 2.8)
    slope.computeVertexNormals()
    mesh(
      slope,
      new T.MeshLambertMaterial({ color: 0x393256, flatShading: true }),
      0,
      0,
      -80,
    )
    for (let j = 0; j < 75; j++) {
      const x = rand() * 150 - 75,
        z = rand() * 37 - 17,
        h = height(x, z) + 1.4
      box(x, h, z - 80, 3.36, 3.8, 2.6, 0x695169)
      box(x, h + 2, z - 80, 3.78, 0.4, 2.9, 0x57374b)
      for (const k of [-1, 1])
        glow(
          x + k * 0.87,
          h + 0.75,
          z - 78.63,
          0.59,
          0.81,
          0.06,
          j % 3 ? 0xffc067 : 0xffebc2,
        )
    }
    for (let i = -52; i <= 52; i += 2) {
      box(i, 4, -50, 2, 8 + rand() * 4, 8, 0x3e425e)
      tree(i, -44, 8 + rand() * 6)
    }
    for (let j = 0; j < 7; j++) {
      box(0, 0.82 * j, -31 - j, 90, 1.3, 1.2, 0x424668)
      for (let i = -43; i <= 43; i++) {
        if (i % 11 === 0 || rand() > (stage === 3 ? 0.97 : 0.44)) continue
        box(
          i,
          1 + j * 0.82,
          -31 - j,
          0.68,
          0.85,
          0.61,
          choose([0xff4e31, 0x19d5ae, 0xffc744, 0xf7d1ac]),
        )
        oval(i, 1.62 + j * 0.82, -31 - j, 0.51, 0.56, 0.52, 0xf1a876)
      }
    }
    for (let i = -42; i <= 42; i += 7) {
      box(i, 7, -37, 0.12, 9, 0.13, 0xd6aca2)
      for (let j = 0; j < 8; j++)
        box(
          i + j * 0.49,
          10 + 0.38 * Math.sin(j * 0.8),
          -37 + j * 0.12,
          0.54,
          2,
          0.1,
          i % 2 ? 0x1acbab : 0xeb553e,
        )
    }
    box(0, 1, -29, 90, 2, 0.4, 0x204462)
    for (let i = -42; i < 43; i += 6) box(i, 1, -28.75, 4, 0.33, 0.1, 0xefbe78)
  }
  for (const k of [-1, 1]) {
    for (let i = -24; i <= 24; i += 5) tree(k * 51, i, 7 + rand() * 6)
    if (stage >= 2)
      for (let j = 0; j < 3; j++) {
        box(k * 20, 0.6 + j * 0.58, -26 - j * 0.8, 15, 0.26, 0.8, 0xce8044)
        for (const r of [-1, 1])
          box(
            k * 20 + r * 6,
            0.36 + j * 0.29,
            -26 - j * 0.8,
            0.25,
            0.8 + j * 0.58,
            0.6,
            0x493745,
          )
      }
    if (night || stage >= 3) {
      const x = k * 32
      box(x, 10, -29, 0.52, 20, 0.55, 0x273c4a)
      box(x, 20, -29, 7.6, 3.5, 0.48, 0x26374a)
      for (let i = -3; i <= 3; i++)
        for (let j = -1; j <= 1; j++)
          (stage >= 3 ? glow : box)(
            x + i,
            20 + j,
            -28.7,
            0.85,
            0.84,
            0.21,
            stage >= 3 ? 0xfff6cc : 0x8295a3,
          )
      if (stage >= 3) {
        mesh(
          new T.PlaneGeometry(18, 13),
          new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            vertexShader:
              'varying vec2 v;void main(){v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(1.,.81,.53,.62*pow(max(0.,1.-2.*r),2.));}',
          }),
          x,
          20,
          -28.4,
        )
        const lamp = new T.PointLight(0xffeeba, 1800, 80, 1.8)
        lamp.position.set(x, 19, -24)
        scene.add(lamp)
      }
    }
  }
  return sky
}
