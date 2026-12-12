/* =====================================================
   TRIPINSIGHT AIRLINES
   MODELO 3D PERSONALIZADO — VERSÃO 1
===================================================== */

window.criarAviaoTripInsight = function (THREE) {

    const aviao = new THREE.Group();

    const branco = new THREE.MeshPhysicalMaterial({
        color: 0xf4f6fa,
        metalness: 0.25,
        roughness: 0.24,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2
    });

    const azul = new THREE.MeshPhysicalMaterial({
        color: 0x0755ad,
        metalness: 0.3,
        roughness: 0.25,
        clearcoat: 0.9
    });

    const metal = new THREE.MeshStandardMaterial({
        color: 0xb7c0cb,
        metalness: 0.8,
        roughness: 0.3
    });

    const vidro = new THREE.MeshPhysicalMaterial({
        color: 0x142331,
        metalness: 0.35,
        roughness: 0.15,
        clearcoat: 1
    });

    const escuro = new THREE.MeshStandardMaterial({
        color: 0x141b23,
        roughness: 0.65
    });


    /* FUNÇÃO AUXILIAR */

    function adicionar(geometria, material, x = 0, y = 0, z = 0) {

        const mesh = new THREE.Mesh(
            geometria,
            material
        );

        mesh.position.set(x, y, z);

        aviao.add(mesh);

        return mesh;

    }


    /* =================================================
       FUSELAGEM AERODINÂMICA
    ================================================= */

    const perfil = [

        [0, -3.85],
        [0.06, -3.78],
        [0.15, -3.5],
        [0.27, -3.15],
        [0.39, -2.75],
        [0.47, -2.25],
        [0.49, -1.65],
        [0.49, 1.8],
        [0.48, 2.25],
        [0.43, 2.65],
        [0.34, 3.05],
        [0.22, 3.4],
        [0.09, 3.65],
        [0, 3.7]

    ].map(([x, y]) => new THREE.Vector2(x, y));

    const curva = new THREE.SplineCurve(perfil);

    const geometriaFuselagem = new THREE.LatheGeometry(
        curva.getPoints(120),
        96
    );

    const fuselagem = adicionar(
        geometriaFuselagem,
        branco
    );

    fuselagem.rotation.x = Math.PI / 2;


    /* =================================================
       SUPERFÍCIES AERODINÂMICAS
    ================================================= */

    function criarAsa(secoes, material) {

        const vertices = [];
        const indices = [];

        const segmentos = 32;

        secoes.forEach(secao => {

            const {
                x,
                frente,
                tras,
                altura,
                espessura
            } = secao;

            for (let i = 0; i <= segmentos; i++) {

                const angulo =
                    i / segmentos * Math.PI * 2;

                const t =
                    (1 - Math.cos(angulo)) / 2;

                const z =
                    frente + (tras - frente) * t;

                const y =
                    altura +
                    Math.sin(angulo) *
                    espessura *
                    (1 - t * 0.45);

                vertices.push(x, y, z);

            }

        });

        const passo = segmentos + 1;

        for (let s = 0; s < secoes.length - 1; s++) {

            for (let i = 0; i < segmentos; i++) {

                const a = s * passo + i;
                const b = a + passo;

                indices.push(
                    a, b, a + 1,
                    a + 1, b, b + 1
                );

            }

        }

        const geometria = new THREE.BufferGeometry();

        geometria.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(vertices, 3)
        );

        geometria.setIndex(indices);

        geometria.computeVertexNormals();

        return adicionar(geometria, material);

    }

    const materialAsa = branco.clone();

    materialAsa.side = THREE.DoubleSide;


    /* =================================================
       ASAS PRINCIPAIS
    ================================================= */

    [-1, 1].forEach(lado => {

        criarAsa([

            {
                x: lado * 0.30,
                frente: 1.10,
                tras: -1.30,
                altura: -0.13,
                espessura: 0.15
            },

            {
                x: lado * 1.10,
                frente: 0.65,
                tras: -1.45,
                altura: -0.08,
                espessura: 0.10
            },

            {
                x: lado * 2.15,
                frente: -0.05,
                tras: -1.65,
                altura: 0.02,
                espessura: 0.065
            },

            {
                x: lado * 3.15,
                frente: -0.85,
                tras: -1.90,
                altura: 0.18,
                espessura: 0.035
            },

            {
                x: lado * 3.80,
                frente: -1.40,
                tras: -2.02,
                altura: 0.34,
                espessura: 0.012
            }

        ], materialAsa);


        /* WINGLETS AZUIS */

        const materialWinglet = azul.clone();

        materialWinglet.side = THREE.DoubleSide;

        criarAsa([

            {
                x: lado * 3.78,
                frente: -1.40,
                tras: -2.02,
                altura: 0.34,
                espessura: 0.035
            },

            {
                x: lado * 3.94,
                frente: -1.55,
                tras: -2.02,
                altura: 0.65,
                espessura: 0.022
            },

            {
                x: lado * 4.02,
                frente: -1.78,
                tras: -2.06,
                altura: 0.98,
                espessura: 0.005
            }

        ], materialWinglet);


        /* ESTABILIZADORES TRASEIROS */

        criarAsa([

            {
                x: lado * 0.18,
                frente: -2.25,
                tras: -3.45,
                altura: 0.12,
                espessura: 0.065
            },

            {
                x: lado * 0.85,
                frente: -2.65,
                tras: -3.55,
                altura: 0.19,
                espessura: 0.04
            },

            {
                x: lado * 1.65,
                frente: -3.20,
                tras: -3.72,
                altura: 0.32,
                espessura: 0.008
            }

        ], materialAsa);

    });


    /* =================================================
       CAUDA VERTICAL
    ================================================= */

    const formatoCauda = new THREE.Shape();

    formatoCauda.moveTo(-0.05, 0);

    formatoCauda.bezierCurveTo(
        -0.3, 0.4,
        -0.7, 1.2,
        -1.05, 1.65
    );

    formatoCauda.lineTo(-1.43, 1.65);
    formatoCauda.lineTo(-1.15, 0.05);
    formatoCauda.closePath();

    const cauda = adicionar(

        new THREE.ExtrudeGeometry(formatoCauda, {

            depth: 0.055,
            bevelEnabled: true,
            bevelSize: 0.025,
            bevelThickness: 0.025,
            bevelSegments: 4,
            curveSegments: 24

        }),

        azul

    );

    cauda.rotation.y = -Math.PI / 2;

    cauda.position.set(
        0.025,
        0.24,
        -2.12
    );


    /* =================================================
       TURBINAS REALISTAS
    ================================================= */

    const ventiladores = [];

    [-1, 1].forEach(lado => {

        const motor = new THREE.Group();

        motor.position.set(
            lado * 1.45,
            -0.48,
            0.55
        );

        aviao.add(motor);

        function parteMotor(
            geometria,
            material,
            z = 0
        ) {

            const mesh = new THREE.Mesh(
                geometria,
                material
            );

            mesh.position.z = z;

            motor.add(mesh);

            return mesh;

        }


        /* CARCAÇA CURVA */

        const perfilMotor = [

            [0.29, -0.66],
            [0.34, -0.54],
            [0.37, -0.30],
            [0.38, 0.05],
            [0.36, 0.40],
            [0.31, 0.58],
            [0.27, 0.61],
            [0.25, 0.53],
            [0.25, -0.48],
            [0.29, -0.66]

        ].map(([x, y]) => new THREE.Vector2(x, y));

        const carcaca = parteMotor(

            new THREE.LatheGeometry(
                perfilMotor,
                64
            ),

            branco

        );

        carcaca.rotation.x = Math.PI / 2;


        /* ANEL METÁLICO FRONTAL */

        parteMotor(

            new THREE.TorusGeometry(
                0.285,
                0.035,
                16,
                64
            ),

            metal,

            0.58

        );


        /* INTERIOR ESCURO */

        parteMotor(

            new THREE.CircleGeometry(0.265, 48),

            escuro,

            0.38

        );


        /* VENTILADOR */

        const ventilador = new THREE.Group();

        ventilador.position.z = 0.43;

        for (let i = 0; i < 22; i++) {

            const suporte = new THREE.Group();

            suporte.rotation.z =
                i / 22 * Math.PI * 2;

            const pa = new THREE.Mesh(

                new THREE.BoxGeometry(
                    0.045,
                    0.18,
                    0.018
                ),

                metal

            );

            pa.position.y = 0.15;

            pa.rotation.z = 0.35;

            suporte.add(pa);

            ventilador.add(suporte);

        }

        motor.add(ventilador);

        ventiladores.push(ventilador);


        /* CONE CENTRAL */

        const cone = parteMotor(

            new THREE.ConeGeometry(
                0.09,
                0.20,
                32
            ),

            metal,

            0.48

        );

        cone.rotation.x = Math.PI / 2;


        /* ESCAPAMENTO */

        const escapamento = parteMotor(

            new THREE.CylinderGeometry(
                0.19,
                0.15,
                0.35,
                32
            ),

            metal,

            -0.65

        );

        escapamento.rotation.x = Math.PI / 2;


        /* SUPORTE DO MOTOR */

        const suporte = adicionar(

            new THREE.BoxGeometry(
                0.18,
                0.32,
                0.55
            ),

            branco,

            lado * 1.45,
            -0.17,
            0.35

        );

        suporte.rotation.x = -0.12;

    });


    /* =================================================
       JANELAS DOS PASSAGEIROS
    ================================================= */

    const geometriaJanela = new THREE.SphereGeometry(
        1,
        16,
        12
    );

    [-1, 1].forEach(lado => {

        for (let i = 0; i < 32; i++) {

            const z = -2.05 + i * 0.135;

            const raio = z < -1.8
                ? 0.47
                : 0.49;

            const janela = adicionar(

                geometriaJanela,

                vidro,

                lado * (raio - 0.018),

                0.105,

                z

            );

            janela.scale.set(
                0.022,
                0.047,
                0.033
            );

        }

    });


    /* =================================================
       CABINE DOS PILOTOS
    ================================================= */

    [-1, 1].forEach(lado => {

        const janelaFrontal = adicionar(

            new THREE.SphereGeometry(
                1,
                32,
                16
            ),

            vidro,

            lado * 0.115,

            0.235,

            3.03

        );

        janelaFrontal.scale.set(
            0.105,
            0.065,
            0.17
        );

        janelaFrontal.rotation.y =
            lado * 0.38;


        const janelaLateral = adicionar(

            new THREE.SphereGeometry(
                1,
                24,
                12
            ),

            vidro,

            lado * 0.23,

            0.225,

            2.85

        );

        janelaLateral.scale.set(
            0.04,
            0.065,
            0.13
        );

        janelaLateral.rotation.y =
            lado * 0.20;

    });


    /* =================================================
       IDENTIDADE VISUAL TRIPINSIGHT
    ================================================= */

    const canvas = document.createElement("canvas");

    canvas.width = 1024;

    canvas.height = 256;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, 1024, 256);

    ctx.fillStyle = "#0755ad";

    ctx.font = "bold 125px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillText(
        "TripInsight",
        512,
        110
    );

    ctx.font = "30px Arial";

    ctx.fillStyle = "#52718e";

    ctx.fillText(
        "DISCOVER  •  EXPLORE  •  LIVE",
        512,
        205
    );

    const texturaLogo = new THREE.CanvasTexture(canvas);

    texturaLogo.colorSpace = THREE.SRGBColorSpace;

    texturaLogo.anisotropy = 4;

    const materialLogo = new THREE.MeshBasicMaterial({

        map: texturaLogo,

        transparent: true,

        depthWrite: false,

        polygonOffset: true,

        polygonOffsetFactor: -2,

        side: THREE.DoubleSide

    });

    [-1, 1].forEach(lado => {

        const logo = adicionar(

            new THREE.PlaneGeometry(
                1.65,
                0.30
            ),

            materialLogo,

            lado * 0.48,

            0.27,

            1.40

        );

        logo.rotation.y =
            lado * Math.PI / 2;

    });


    /* =================================================
       LUZES DE NAVEGAÇÃO
    ================================================= */

    adicionar(

        new THREE.SphereGeometry(
            0.025,
            12,
            12
        ),

        new THREE.MeshBasicMaterial({
            color: 0xff3030
        }),

        -4.02, 0.98, -1.9

    );

    adicionar(

        new THREE.SphereGeometry(
            0.025,
            12,
            12
        ),

        new THREE.MeshBasicMaterial({
            color: 0x20ff80
        }),

        4.02, 0.98, -1.9

    );


    /* LUZ SUPERIOR */

    const luzSuperior = adicionar(

        new THREE.SphereGeometry(
            0.025,
            12,
            12
        ),

        new THREE.MeshBasicMaterial({
            color: 0xff2222
        }),

        0, 0.49, 0.2

    );


    /* RETORNAR MODELO */

    return {

        aviao,

        ventiladores,

        luzSuperior

    };

};