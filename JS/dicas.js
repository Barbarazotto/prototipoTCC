




(function () {

    "use strict";

    /* =====================================================
       FONTES DE CONSULTA
    ===================================================== */

    const fontes = {

        consumidor: {
            nome: "Ministério da Justiça - Direitos do viajante",
            url: "https://www.gov.br/mj/pt-br/assuntos/noticias/vai-viajar-nas-ferias-de-julho-saiba-quais-sao-os-seus-direitos"
        },

        procon: {
            nome: "Procon - Viagem e hospedagem",
            url: "https://www.ba.gov.br/social/78/viagem-e-hospedagem"
        },

        anac: {
            nome: "ANAC - Agência Nacional de Aviação Civil",
            url: "https://www.gov.br/anac/pt-br"
        },

        antt: {
            nome: "ANTT - Documentos de embarque",
            url: "https://www.gov.br/antt/pt-br/assuntos/passageiros/passageiros-2026/documentosdeembarque/"
        },

        turismo: {
            nome: "Ministério do Turismo",
            url: "https://www.gov.br/turismo/pt-br"
        },

        cadastur: {
            nome: "Cadastur - Cadastro de prestadores turísticos",
            url: "https://cadastur.turismo.gov.br/"
        },

        passaporte: {
            nome: "Polícia Federal - Documentação necessária",
            url: "https://www.gov.br/pf/pt-br/assuntos/passaporte/documentacao/lista-brasileiro"
        },

        menores: {
            nome: "Polícia Federal - Viagens de crianças e adolescentes",
            url: "https://www.gov.br/pf/pt-br/assuntos/imigracao/duvidas-frequentes/controle-migratorio/quais-as-regras-de-viagem"
        },

        consumidorGov: {
            nome: "Consumidor.gov.br",
            url: "https://www.consumidor.gov.br/"
        },

        saude: {
            nome: "Ministério da Saúde",
            url: "https://www.gov.br/saude/pt-br"
        },

        anvisa: {
            nome: "Agência Nacional de Vigilância Sanitária",
            url: "https://www.gov.br/anvisa/pt-br"
        },

        solo: {
            nome: "Ministério do Turismo - Guia para mulheres que viajam sozinhas",
            url: "https://www.gov.br/turismo/pt-br/centrais-de-conteudo-/publicacoes/mulheres-viajam-sozinhas_digital_05-1.pdf/@@display-file/file"
        }

    };


    /* =====================================================
       CONFIGURAÇÕES DAS CATEGORIAS
    ===================================================== */

    const categoriasDicas = {

        economia: {
            nome: "Economia",
            icone: "fa-wallet"
        },

        hospedagem: {
            nome: "Hospedagem",
            icone: "fa-bed"
        },

        transporte: {
            nome: "Transporte",
            icone: "fa-plane"
        },

        planejamento: {
            nome: "Planejamento",
            icone: "fa-calendar-check"
        },

        seguranca: {
            nome: "Segurança",
            icone: "fa-shield-halved"
        },

        bagagem: {
            nome: "Bagagem",
            icone: "fa-suitcase-rolling"
        },

        familia: {
            nome: "Família",
            icone: "fa-people-group"
        },

        solo: {
            nome: "Viagem solo",
            icone: "fa-person-walking-luggage"
        },

        alimentacao: {
            nome: "Alimentação",
            icone: "fa-utensils"
        },

        documentacao: {
            nome: "Documentação",
            icone: "fa-passport"
        }

    };


    /* =====================================================
       CONTEÚDO COMPLETO DAS DICAS
    ===================================================== */

    const dicas = [

        /* =================================================
           DICA 01 - ECONOMIA
        ================================================= */

        {

            id: "economizar-durante-viagem",

            categoria: "economia",

            titulo: "Como economizar durante a viagem",

            descricao:
                "Descubra como aproveitar seu destino sem ultrapassar o orçamento planejado.",

            tempo: 3,

            palavrasChave:
                "dinheiro gastos barato orçamento economia passeios descontos",

            conteudo: `

                <p>
                    Viajar não precisa significar gastar além das
                    suas possibilidades. Com organização e algumas
                    escolhas conscientes, é possível aproveitar
                    diferentes experiências sem comprometer
                    seu orçamento.
                </p>

                <h3>1. Defina um limite diário</h3>

                <p>
                    Separe uma quantia para alimentação, transporte,
                    passeios e pequenas compras. Acompanhe seus
                    gastos diariamente para evitar surpresas.
                </p>

                <h3>2. Procure atrações gratuitas</h3>

                <p>
                    Praias, parques públicos, centros históricos,
                    feiras culturais e alguns museus podem oferecer
                    atividades gratuitas.
                </p>

                <p>
                    Consulte os horários e as condições de visitação
                    nos canais oficiais de cada atração.
                </p>

                <h3>3. Evite compras por impulso</h3>

                <p>
                    Compare preços antes de comprar lembranças,
                    contratar passeios ou adquirir produtos em
                    regiões turísticas.
                </p>

                <h3>4. Reserve dinheiro para imprevistos</h3>

                <p>
                    Mantenha uma parte do orçamento disponível
                    para mudanças de roteiro, necessidades de saúde
                    ou despesas inesperadas.
                </p>

                <div class="exemplo-dica">

                    <h3>Exemplo de orçamento diário</h3>

                    <p>
                        Em uma viagem hipotética, você pode organizar
                        um limite de R$ 200 por dia da seguinte forma:
                    </p>

                    <ul>
                        <li>Alimentação: R$ 80</li>
                        <li>Transporte: R$ 40</li>
                        <li>Passeios: R$ 50</li>
                        <li>Reserva: R$ 30</li>
                    </ul>

                    <p>
                        Os valores são apenas ilustrativos e não
                        representam preços pesquisados de um destino.
                    </p>

                </div>

            `,

            checklist: [
                "Definir meu orçamento diário",
                "Pesquisar atrações gratuitas",
                "Comparar preços de passeios",
                "Registrar os gastos da viagem",
                "Separar uma reserva para imprevistos"
            ],

            extra:
                "Utilize o planejamento financeiro do TripInsight para acompanhar seus gastos e comparar o orçamento previsto com o valor efetivamente utilizado.",

            fontes: [
                fontes.consumidor,
                fontes.turismo
            ]

        },


        /* =================================================
           DICA 02 - HOSPEDAGEM
        ================================================= */

        {

            id: "economizar-hospedagem",

            categoria: "hospedagem",

            titulo: "Como economizar na hospedagem",

            descricao:
                "Aprenda a encontrar acomodações confortáveis com um bom custo-benefício.",

            tempo: 3,

            palavrasChave:
                "hotel pousada hostel apartamento diária reserva acomodação",

            conteudo: `

                <p>
                    A hospedagem costuma representar uma parte
                    importante dos gastos de uma viagem. Escolher
                    apenas pela diária mais barata nem sempre
                    significa economizar.
                </p>

                <h3>1. Compare diferentes acomodações</h3>

                <p>
                    Pesquise hotéis, pousadas, hostels e imóveis
                    de temporada. Considere o conforto, a localização
                    e os serviços oferecidos.
                </p>

                <h3>2. Analise a localização</h3>

                <p>
                    Uma hospedagem distante das atrações pode
                    aumentar os gastos com deslocamentos.
                    Compare o custo total da estadia e do transporte.
                </p>

                <h3>3. Verifique as taxas adicionais</h3>

                <p>
                    Confira se o preço inclui café da manhã,
                    estacionamento, limpeza e demais serviços
                    necessários durante a estadia.
                </p>

                <h3>4. Leia avaliações recentes</h3>

                <p>
                    Observe comentários sobre limpeza, segurança,
                    atendimento e correspondência entre as fotos
                    anunciadas e as acomodações reais.
                </p>

                <h3>5. Confira as condições da reserva</h3>

                <p>
                    Antes de pagar, verifique as regras de
                    cancelamento, reembolso e alteração de datas.
                    Guarde o comprovante da contratação.
                </p>

            `,

            checklist: [
                "Comparar pelo menos três hospedagens",
                "Verificar a localização",
                "Ler avaliações recentes",
                "Conferir taxas adicionais",
                "Salvar o comprovante da reserva"
            ],

            extra:
                "Uma hospedagem com cozinha pode ajudar a reduzir os gastos com alimentação, principalmente em viagens mais longas ou em família.",

            fontes: [
                fontes.procon,
                fontes.consumidor,
                fontes.cadastur
            ]

        },


        /* =================================================
           DICA 03 - TRANSPORTE
        ================================================= */

        {

            id: "economizar-transporte",

            categoria: "transporte",

            titulo: "Economizando no transporte",

            descricao:
                "Compare alternativas de deslocamento e reduza os gastos durante a viagem.",

            tempo: 3,

            palavrasChave:
                "ônibus avião carro metrô aplicativo passagem combustível",

            conteudo: `

                <p>
                    O transporte deve ser planejado tanto para
                    chegar ao destino quanto para circular
                    durante a estadia.
                </p>

                <h3>1. Compare diferentes meios de transporte</h3>

                <p>
                    Analise passagens aéreas, ônibus e viagens
                    de carro. Considere o tempo de deslocamento,
                    o conforto e todos os custos envolvidos.
                </p>

                <h3>2. Pesquise o transporte público</h3>

                <p>
                    Verifique se o destino possui ônibus,
                    metrô ou outros serviços que atendam
                    às principais atrações.
                </p>

                <h3>3. Organize atrações próximas</h3>

                <p>
                    Visite lugares da mesma região no mesmo dia
                    para reduzir deslocamentos desnecessários.
                </p>

                <h3>4. Calcule os custos de um carro</h3>

                <p>
                    Inclua aluguel, combustível, pedágios,
                    estacionamento e eventuais seguros.
                </p>

                <h3>5. Confira as condições das passagens</h3>

                <p>
                    Verifique bagagem incluída, horários,
                    conexões e regras de alteração antes
                    de finalizar a compra.
                </p>

            `,

            checklist: [
                "Comparar os meios de transporte",
                "Pesquisar o transporte público",
                "Organizar atrações próximas",
                "Calcular custos adicionais",
                "Salvar os comprovantes das passagens"
            ],

            extra:
                "Uma passagem mais barata pode deixar de compensar quando exige gastos elevados com bagagem ou deslocamento até o aeroporto.",

            fontes: [
                fontes.anac,
                fontes.antt,
                fontes.consumidor
            ]

        },


        /* =================================================
           DICA 04 - PLANEJAMENTO
        ================================================= */

        {

            id: "planejar-gastos",

            categoria: "planejamento",

            titulo: "Planeje seus gastos",

            descricao:
                "Organize seu orçamento antes de viajar e acompanhe suas despesas.",

            tempo: 3,

            palavrasChave:
                "planejamento financeiro dinheiro orçamento despesas controle",

            conteudo: `

                <p>
                    Um planejamento financeiro ajuda a entender
                    quanto será necessário para realizar uma
                    viagem sem comprometer outras despesas.
                </p>

                <h3>1. Defina o orçamento total</h3>

                <p>
                    Determine quanto dinheiro está disponível
                    para a viagem considerando suas demais
                    responsabilidades financeiras.
                </p>

                <h3>2. Separe os gastos por categoria</h3>

                <ul>
                    <li>Transporte até o destino.</li>
                    <li>Hospedagem.</li>
                    <li>Alimentação.</li>
                    <li>Transporte local.</li>
                    <li>Passeios e atrações.</li>
                    <li>Compras pessoais.</li>
                    <li>Reserva para imprevistos.</li>
                </ul>

                <h3>3. Diferencie estimativas de gastos reais</h3>

                <p>
                    O orçamento planejado representa uma previsão.
                    Já o gasto real corresponde ao valor efetivamente
                    pago durante a viagem.
                </p>

                <h3>4. Atualize os valores</h3>

                <p>
                    Registre as despesas conforme elas acontecem
                    e acompanhe quanto ainda está disponível.
                </p>

                <div class="exemplo-dica">

                    <h3>Exemplo ilustrativo</h3>

                    <div class="tabela-dica-container">

                        <table>

                            <thead>

                                <tr>
                                    <th>Categoria</th>
                                    <th>Planejado</th>
                                    <th>Real</th>
                                </tr>

                            </thead>

                            <tbody>

                                <tr>
                                    <td>Hospedagem</td>
                                    <td>R$ 800</td>
                                    <td>R$ 750</td>
                                </tr>

                                <tr>
                                    <td>Alimentação</td>
                                    <td>R$ 400</td>
                                    <td>R$ 450</td>
                                </tr>

                                <tr>
                                    <td>Transporte</td>
                                    <td>R$ 300</td>
                                    <td>R$ 280</td>
                                </tr>

                                <tr>
                                    <td>Passeios</td>
                                    <td>R$ 300</td>
                                    <td>R$ 250</td>
                                </tr>

                                <tr>
                                    <td><strong>Total</strong></td>
                                    <td>R$ 1.800</td>
                                    <td>R$ 1.730</td>
                                </tr>

                            </tbody>

                        </table>

                    </div>

                    <p>
                        Neste exemplo fictício, o viajante
                        gastou R$ 70 a menos do que havia planejado.
                    </p>

                </div>

            `,

            checklist: [
                "Definir o orçamento total",
                "Separar os gastos por categoria",
                "Pesquisar preços atualizados",
                "Reservar dinheiro para emergências",
                "Acompanhar os gastos reais"
            ],

            extra:
                "Compare seu planejamento com as experiências publicadas por outros usuários do TripInsight, considerando as diferenças de época, duração e quantidade de viajantes.",

            fontes: [
                fontes.turismo,
                fontes.consumidor
            ]

        },


        /* =================================================
           DICA 05 - BAGAGEM
        ================================================= */

        {

            id: "o-que-levar-na-viagem",

            categoria: "bagagem",

            titulo: "O que levar na viagem",

            descricao:
                "Monte uma mala organizada com tudo o que realmente precisa.",

            tempo: 3,

            palavrasChave:
                "mala roupas mochila checklist bagagem itens documentos",

            conteudo: `

                <p>
                    Preparar a bagagem com antecedência ajuda
                    a evitar esquecimentos, excesso de peso
                    e compras desnecessárias durante a viagem.
                </p>

                <h3>1. Consulte a previsão do tempo</h3>

                <p>
                    Escolha roupas adequadas ao clima e às
                    atividades previstas para o destino.
                </p>

                <h3>2. Organize combinações de roupas</h3>

                <p>
                    Prefira peças que possam ser utilizadas
                    em diferentes combinações e situações.
                </p>

                <h3>3. Separe os itens essenciais</h3>

                <ul>
                    <li>Documentos pessoais.</li>
                    <li>Carregador de celular.</li>
                    <li>Produtos de higiene pessoal.</li>
                    <li>Medicamentos de uso habitual.</li>
                    <li>Roupas adequadas ao clima.</li>
                    <li>Calçados confortáveis.</li>
                </ul>

                <h3>4. Confira as regras da bagagem</h3>

                <p>
                    Em viagens aéreas, consulte os limites
                    de peso, dimensões e itens permitidos
                    na bagagem de mão e despachada.
                </p>

                <h3>5. Proteja objetos importantes</h3>

                <p>
                    Mantenha documentos, objetos de valor e
                    medicamentos essenciais acessíveis,
                    respeitando as regras de transporte.
                </p>

            `,

            checklist: [
                "Separar documentos pessoais",
                "Conferir a previsão do tempo",
                "Organizar roupas e calçados",
                "Separar produtos de higiene",
                "Guardar carregadores",
                "Conferir as regras da bagagem"
            ],

            extra:
                "Faça uma lista antes de arrumar a mala e confira novamente todos os itens antes de sair de casa.",

            fontes: [
                fontes.anac,
                fontes.saude
            ]

        },


        /* =================================================
           DICA 06 - COMPARAÇÃO DE PREÇOS
        ================================================= */

        {

            id: "comparar-precos",

            categoria: "economia",

            titulo: "Compare preços antes de comprar",

            descricao:
                "Evite pagar mais caro por passagens, hospedagens e passeios.",

            tempo: 2,

            palavrasChave:
                "comparação pesquisa preço desconto promoção oferta compra",

            conteudo: `

                <p>
                    Comparar preços permite identificar ofertas
                    que realmente apresentam um bom custo-benefício.
                </p>

                <h3>1. Consulte diferentes fornecedores</h3>

                <p>
                    Pesquise o mesmo serviço em diferentes
                    plataformas e também no canal oficial
                    da empresa responsável.
                </p>

                <h3>2. Compare condições equivalentes</h3>

                <p>
                    Verifique se as ofertas possuem as mesmas
                    datas, serviços, quantidade de pessoas,
                    taxas e condições de cancelamento.
                </p>

                <h3>3. Analise o valor final</h3>

                <p>
                    Não considere apenas o preço anunciado.
                    Confira o total apresentado antes do pagamento.
                </p>

                <h3>4. Guarde as informações da oferta</h3>

                <p>
                    Salve comprovantes, condições contratadas
                    e registros da oferta para facilitar
                    eventuais solicitações posteriores.
                </p>

            `,

            checklist: [
                "Pesquisar em diferentes plataformas",
                "Comparar condições equivalentes",
                "Verificar o preço final",
                "Conferir a reputação da empresa",
                "Guardar os comprovantes"
            ],

            extra:
                "Desconfie de preços muito abaixo das demais ofertas, especialmente quando o vendedor exige pagamento imediato.",

            fontes: [
                fontes.consumidor,
                fontes.procon,
                fontes.consumidorGov
            ]

        },


        /* =================================================
           DICA 07 - SEGURANÇA
        ================================================= */

        {

            id: "viajar-com-seguranca",

            categoria: "seguranca",

            titulo: "Como viajar com mais segurança",

            descricao:
                "Conheça cuidados importantes para proteger seus pertences e aproveitar o destino.",

            tempo: 3,

            palavrasChave:
                "segurança emergência proteção celular dinheiro documentos",

            conteudo: `

                <h3>1. Pesquise sobre o destino</h3>

                <p>
                    Conheça as regiões que pretende visitar,
                    os meios de transporte disponíveis e
                    as orientações das autoridades locais.
                </p>

                <h3>2. Proteja seus pertences</h3>

                <p>
                    Evite deixar objetos de valor desacompanhados
                    e mantenha bolsas e mochilas fechadas,
                    principalmente em locais movimentados.
                </p>

                <h3>3. Compartilhe seu roteiro</h3>

                <p>
                    Informe uma pessoa de confiança sobre
                    sua hospedagem e seus principais
                    deslocamentos.
                </p>

                <h3>4. Prepare-se para emergências</h3>

                <p>
                    Salve contatos importantes e identifique
                    os serviços de atendimento disponíveis
                    no destino.
                </p>

                <h3>5. Proteja suas informações digitais</h3>

                <p>
                    Utilize senhas seguras, bloqueio de tela
                    e evite realizar operações financeiras
                    em redes públicas desconhecidas.
                </p>

            `,

            checklist: [
                "Pesquisar as regiões do destino",
                "Compartilhar o roteiro",
                "Salvar contatos de emergência",
                "Proteger documentos e pertences",
                "Configurar a segurança do celular"
            ],

            extra:
                "Evite publicar sua localização em tempo real para pessoas desconhecidas nas redes sociais.",

            fontes: [
                fontes.turismo,
                fontes.solo
            ]

        },


        /* =================================================
           DICA 08 - GOLPES
        ================================================= */

        {

            id: "evitar-golpes-em-viagens",

            categoria: "seguranca",

            titulo: "Como evitar golpes em viagens",

            descricao:
                "Identifique ofertas suspeitas e contrate serviços turísticos com mais segurança.",

            tempo: 3,

            palavrasChave:
                "golpe fraude pix reserva falsa pagamento agência",

            conteudo: `

                <h3>1. Verifique a empresa</h3>

                <p>
                    Pesquise a reputação do fornecedor,
                    seus canais oficiais e os registros
                    disponíveis sobre a atividade turística.
                </p>

                <h3>2. Desconfie de ofertas exageradas</h3>

                <p>
                    Preços muito inferiores aos encontrados
                    em outras empresas merecem uma análise
                    cuidadosa.
                </p>

                <h3>3. Confira os dados do pagamento</h3>

                <p>
                    Antes de realizar uma transferência,
                    confirme a identidade do destinatário
                    e sua relação com o serviço contratado.
                </p>

                <h3>4. Solicite comprovantes</h3>

                <p>
                    Guarde contratos, confirmações de reserva
                    e comprovantes de pagamento.
                </p>

                <h3>5. Utilize canais oficiais</h3>

                <p>
                    Em caso de problemas, entre em contato
                    com a empresa, o banco e os órgãos
                    de proteção ao consumidor, conforme
                    a situação.
                </p>

            `,

            checklist: [
                "Verificar a reputação da empresa",
                "Consultar o Cadastur quando aplicável",
                "Confirmar os dados do pagamento",
                "Ler as condições do contrato",
                "Guardar todos os comprovantes"
            ],

            extra:
                "A existência de um cadastro empresarial não garante, sozinha, que uma oferta seja legítima. Confira também os canais oficiais e a identidade do vendedor.",

            fontes: [
                fontes.cadastur,
                fontes.consumidor,
                fontes.consumidorGov
            ]

        },


        /* =================================================
           DICA 09 - FAMÍLIA
        ================================================= */

        {

            id: "viajar-em-familia",

            categoria: "familia",

            titulo: "Como organizar uma viagem em família",

            descricao:
                "Planeje atividades, hospedagem e gastos considerando todos os viajantes.",

            tempo: 3,

            palavrasChave:
                "família crianças filhos pais grupo férias",

            conteudo: `

                <h3>1. Considere as necessidades de todos</h3>

                <p>
                    Escolha atividades adequadas às idades,
                    interesses e condições de mobilidade
                    dos integrantes da família.
                </p>

                <h3>2. Calcule os gastos corretamente</h3>

                <p>
                    Verifique quais serviços são cobrados
                    por pessoa e quais podem ser compartilhados
                    entre os viajantes.
                </p>

                <h3>3. Escolha uma hospedagem adequada</h3>

                <p>
                    Confira a capacidade dos quartos,
                    disponibilidade de camas, acessibilidade
                    e estrutura para alimentação.
                </p>

                <h3>4. Planeje momentos de descanso</h3>

                <p>
                    Evite roteiros excessivamente cheios.
                    Inclua pausas para refeições, descanso
                    e possíveis mudanças de planos.
                </p>

                <h3>5. Organize a documentação</h3>

                <p>
                    Confira os documentos de todos os viajantes
                    e verifique se crianças ou adolescentes
                    precisam de autorizações específicas.
                </p>

            `,

            checklist: [
                "Definir a quantidade de viajantes",
                "Calcular o orçamento familiar",
                "Escolher hospedagem adequada",
                "Organizar atividades para todos",
                "Conferir documentos e autorizações"
            ],

            extra:
                "Compare o custo total de uma acomodação familiar com o preço de vários quartos separados.",

            fontes: [
                fontes.procon,
                fontes.menores,
                fontes.antt
            ]

        },


        /* =================================================
           DICA 10 - CRIANÇAS
        ================================================= */

        {

            id: "viajar-com-criancas",

            categoria: "familia",

            titulo: "Dicas para viajar com crianças",

            descricao:
                "Prepare uma viagem confortável e organizada para os pequenos.",

            tempo: 3,

            palavrasChave:
                "criança bebê filhos autorização família alimentação",

            conteudo: `

                <h3>1. Organize os documentos</h3>

                <p>
                    Verifique os documentos exigidos para
                    o embarque e as autorizações necessárias,
                    considerando a idade, o acompanhante
                    e o destino da viagem.
                </p>

                <h3>2. Prepare uma bolsa de fácil acesso</h3>

                <p>
                    Separe roupas extras, itens de higiene,
                    lanches adequados e objetos que ajudem
                    a criança a se sentir confortável.
                </p>

                <h3>3. Respeite a rotina</h3>

                <p>
                    Considere os horários de alimentação,
                    descanso e as necessidades individuais
                    da criança.
                </p>

                <h3>4. Verifique a estrutura das atrações</h3>

                <p>
                    Pesquise restrições de idade, disponibilidade
                    de banheiros e condições de acessibilidade.
                </p>

                <h3>5. Prepare os cuidados de saúde</h3>

                <p>
                    Organize os medicamentos prescritos,
                    informações de saúde e contatos de
                    atendimento no destino.
                </p>

            `,

            checklist: [
                "Conferir documentos da criança",
                "Verificar autorizações necessárias",
                "Preparar roupas extras",
                "Organizar lanches e itens de higiene",
                "Planejar pausas para descanso"
            ],

            extra:
                "A autorização para emitir um passaporte não é necessariamente a mesma autorização exigida para uma viagem internacional.",

            fontes: [
                fontes.passaporte,
                fontes.menores,
                fontes.antt,
                fontes.saude
            ]

        },


        /* =================================================
           DICA 11 - VIAGEM SOLO
        ================================================= */

        {

            id: "primeira-viagem-sozinho",

            categoria: "solo",

            titulo: "Como planejar sua primeira viagem solo",

            descricao:
                "Descubra como viajar sozinho com mais autonomia, organização e segurança.",

            tempo: 3,

            palavrasChave:
                "sozinho sozinha solo independência primeira viagem",

            conteudo: `

                <h3>1. Escolha um destino adequado</h3>

                <p>
                    Considere a infraestrutura turística,
                    facilidade de deslocamento e atividades
                    que correspondam aos seus interesses.
                </p>

                <h3>2. Organize o orçamento individual</h3>

                <p>
                    Lembre-se de que despesas como hospedagem
                    e transporte particular podem não ser
                    divididas com outros viajantes.
                </p>

                <h3>3. Reserve a hospedagem com antecedência</h3>

                <p>
                    Escolha acomodações bem avaliadas e
                    planeje como chegar até elas.
                </p>

                <h3>4. Mantenha contato com alguém</h3>

                <p>
                    Compartilhe seu roteiro com uma pessoa
                    de confiança e combine momentos para
                    informar que está bem.
                </p>

                <h3>5. Aproveite sua liberdade</h3>

                <p>
                    Monte um roteiro de acordo com seus
                    interesses, sem a obrigação de preencher
                    todos os horários com atividades.
                </p>

            `,

            checklist: [
                "Escolher um destino",
                "Definir o orçamento individual",
                "Reservar hospedagem",
                "Planejar os deslocamentos",
                "Compartilhar meu roteiro"
            ],

            extra:
                "Para uma primeira viagem solo, um destino com boa infraestrutura pode facilitar a adaptação e a organização.",

            fontes: [
                fontes.solo,
                fontes.turismo
            ]

        },


        /* =================================================
           DICA 12 - ALIMENTAÇÃO
        ================================================= */

        {

            id: "economizar-alimentacao",

            categoria: "alimentacao",

            titulo: "Como economizar com alimentação",

            descricao:
                "Conheça estratégias para reduzir despesas sem deixar de experimentar a culinária local.",

            tempo: 2,

            palavrasChave:
                "comida restaurante mercado café almoço jantar refeições",

            conteudo: `

                <h3>1. Pesquise restaurantes antecipadamente</h3>

                <p>
                    Consulte cardápios, avaliações recentes
                    e preços antes de escolher onde comer.
                </p>

                <h3>2. Conheça estabelecimentos locais</h3>

                <p>
                    Restaurantes frequentados por moradores,
                    mercados e feiras podem oferecer opções
                    interessantes de alimentação.
                </p>

                <h3>3. Aproveite os serviços da hospedagem</h3>

                <p>
                    Verifique se o café da manhã está incluído
                    ou se existe uma cozinha disponível.
                </p>

                <h3>4. Organize um orçamento para refeições</h3>

                <p>
                    Separe um valor diário e reserve uma parte
                    para experimentar pratos típicos do destino.
                </p>

                <h3>5. Confira o cardápio completo</h3>

                <p>
                    Observe preços de bebidas, acompanhamentos
                    e demais cobranças antes de fazer o pedido.
                </p>

            `,

            checklist: [
                "Definir orçamento para alimentação",
                "Pesquisar cardápios",
                "Verificar serviços da hospedagem",
                "Conhecer mercados locais",
                "Escolher pratos típicos para experimentar"
            ],

            extra:
                "Economizar não significa deixar de conhecer a gastronomia local. Planeje algumas refeições especiais dentro do seu orçamento.",

            fontes: [
                fontes.consumidor,
                fontes.turismo
            ]

        },


        /* =================================================
           DICA 13 - CUIDADOS COM ALIMENTAÇÃO
        ================================================= */

        {

            id: "cuidados-com-alimentacao",

            categoria: "alimentacao",

            titulo: "Cuidados com a alimentação durante a viagem",

            descricao:
                "Adote hábitos de higiene e hidratação para aproveitar melhor seus passeios.",

            tempo: 2,

            palavrasChave:
                "saúde água higiene alimentos alergia hidratação",

            conteudo: `

                <h3>1. Mantenha-se hidratado</h3>

                <p>
                    Leve água potável durante os passeios,
                    especialmente em atividades ao ar livre
                    e locais com temperaturas elevadas.
                </p>

                <h3>2. Observe as condições de higiene</h3>

                <p>
                    Prefira estabelecimentos que apresentem
                    boas condições de limpeza e conservação
                    dos alimentos.
                </p>

                <h3>3. Informe restrições alimentares</h3>

                <p>
                    Caso possua alergias ou intolerâncias,
                    confirme os ingredientes e os riscos
                    de contato com outros alimentos.
                </p>

                <h3>4. Higienize as mãos</h3>

                <p>
                    Lave as mãos antes das refeições
                    e após utilizar banheiros.
                </p>

                <h3>5. Procure atendimento quando necessário</h3>

                <p>
                    Em caso de sintomas importantes ou
                    persistentes, procure orientação de
                    um profissional de saúde.
                </p>

            `,

            checklist: [
                "Levar água potável",
                "Pesquisar opções de alimentação",
                "Informar restrições alimentares",
                "Manter hábitos de higiene",
                "Identificar serviços de saúde"
            ],

            extra:
                "Em passeios longos, prepare lanches que possam ser transportados e conservados adequadamente.",

            fontes: [
                fontes.saude,
                fontes.anvisa
            ]

        },


        /* =================================================
           DICA 14 - DOCUMENTAÇÃO NACIONAL
        ================================================= */

        {

            id: "documentos-viagem-nacional",

            categoria: "documentacao",

            titulo: "Documentos para viajar pelo Brasil",

            descricao:
                "Confira o que deve ser organizado antes de realizar uma viagem nacional.",

            tempo: 3,

            palavrasChave:
                "rg cin cnh identidade documento embarque brasil",

            conteudo: `

                <h3>1. Confira os documentos aceitos</h3>

                <p>
                    Verifique com a empresa transportadora
                    quais documentos de identificação são
                    aceitos para o seu embarque.
                </p>

                <h3>2. Verifique as informações da passagem</h3>

                <p>
                    Confira se o nome informado na reserva
                    corresponde aos dados do documento
                    que será apresentado.
                </p>

                <h3>3. Atenção às viagens de menores</h3>

                <p>
                    Crianças e adolescentes podem precisar
                    de documentos e autorizações específicas,
                    dependendo da idade e do acompanhante.
                </p>

                <h3>4. Organize os comprovantes</h3>

                <p>
                    Salve passagens, reservas de hospedagem
                    e confirmações de serviços contratados.
                </p>

                <h3>5. Prepare cópias de segurança</h3>

                <p>
                    Guarde cópias protegidas dos documentos
                    importantes. Elas não substituem documentos
                    oficiais exigidos para o embarque.
                </p>

            `,

            checklist: [
                "Conferir documentos aceitos",
                "Verificar os dados da passagem",
                "Organizar autorizações quando necessárias",
                "Salvar reservas",
                "Preparar cópias de segurança"
            ],

            extra:
                "As exigências podem variar conforme o meio de transporte. Consulte as orientações oficiais antes de embarcar.",

            fontes: [
                fontes.anac,
                fontes.antt
            ]

        },


        /* =================================================
           DICA 15 - DOCUMENTAÇÃO INTERNACIONAL
        ================================================= */

        {

            id: "documentos-viagem-internacional",

            categoria: "documentacao",

            titulo: "Documentos para viagens internacionais",

            descricao:
                "Saiba quais exigências devem ser verificadas antes de viajar para outro país.",

            tempo: 3,

            palavrasChave:
                "passaporte visto exterior internacional imigração vacina",

            conteudo: `

                <h3>1. Verifique o documento de viagem</h3>

                <p>
                    Consulte quais documentos são aceitos
                    pelo país de destino e pelos países
                    onde ocorrerão conexões.
                </p>

                <h3>2. Confira a validade do passaporte</h3>

                <p>
                    Alguns destinos exigem um período mínimo
                    de validade restante. Verifique a regra
                    específica antes de comprar a passagem.
                </p>

                <h3>3. Pesquise a necessidade de visto</h3>

                <p>
                    Consulte os canais oficiais do país
                    de destino para conhecer as exigências
                    de entrada aplicáveis à sua viagem.
                </p>

                <h3>4. Verifique as exigências sanitárias</h3>

                <p>
                    Alguns destinos podem exigir comprovantes
                    de vacinação ou outros documentos
                    relacionados à saúde.
                </p>

                <h3>5. Organize a documentação dos menores</h3>

                <p>
                    Verifique se crianças e adolescentes
                    precisam de autorização de viagem
                    internacional específica.
                </p>

                <h3>6. Confira outros requisitos</h3>

                <p>
                    Dependendo do destino, podem ser solicitados
                    comprovantes de hospedagem, recursos
                    financeiros, passagem de retorno ou seguro.
                </p>

            `,

            checklist: [
                "Verificar o documento de viagem",
                "Conferir a validade do passaporte",
                "Pesquisar a necessidade de visto",
                "Verificar exigências sanitárias",
                "Organizar reservas e comprovantes",
                "Conferir autorizações de menores"
            ],

            extra:
                "Consulte as exigências oficiais novamente perto da data da viagem, pois as regras de entrada podem mudar.",

            fontes: [
                fontes.passaporte,
                fontes.menores,
                fontes.anvisa
            ]

        },


        /* =================================================
           DICA 16 - MELHOR ÉPOCA
        ================================================= */

        {

            id: "melhor-epoca-para-viajar",

            categoria: "planejamento",

            titulo: "Como escolher a melhor época para viajar",

            descricao:
                "Considere clima, temporadas, eventos e preços antes de definir suas datas.",

            tempo: 3,

            palavrasChave:
                "temporada férias clima chuva verão inverno feriado",

            conteudo: `

                <h3>1. Conheça o clima do destino</h3>

                <p>
                    Pesquise temperaturas habituais e períodos
                    de chuva para identificar as condições
                    mais adequadas às atividades desejadas.
                </p>

                <h3>2. Compare alta e baixa temporada</h3>

                <p>
                    Em períodos de maior procura, hospedagens
                    e passagens podem apresentar preços
                    mais elevados.
                </p>

                <h3>3. Consulte o calendário de eventos</h3>

                <p>
                    Festivais, feriados e eventos locais
                    podem influenciar a disponibilidade
                    de serviços e o movimento turístico.
                </p>

                <h3>4. Verifique a disponibilidade das atrações</h3>

                <p>
                    Algumas atividades dependem das condições
                    climáticas ou funcionam apenas em
                    determinados períodos.
                </p>

                <h3>5. Compare datas diferentes</h3>

                <p>
                    Se houver flexibilidade, pesquise valores
                    para diferentes semanas antes de
                    realizar as reservas.
                </p>

            `,

            checklist: [
                "Pesquisar o clima do destino",
                "Identificar a alta temporada",
                "Consultar eventos e feriados",
                "Verificar atrações disponíveis",
                "Comparar preços em datas diferentes"
            ],

            extra:
                "A época mais barata nem sempre é a melhor para todas as atividades. Considere também seus objetivos para a viagem.",

            fontes: [
                fontes.turismo
            ]

        },


        /* =================================================
           DICA 17 - PASSAGENS
        ================================================= */

        {

            id: "comprar-passagens",

            categoria: "transporte",

            titulo: "Como comprar passagens com melhor custo-benefício",

            descricao:
                "Aprenda a comparar tarifas, horários e serviços antes de reservar.",

            tempo: 3,

            palavrasChave:
                "passagem aérea avião ônibus tarifa promoção aeroporto",

            conteudo: `

                <h3>1. Pesquise datas alternativas</h3>

                <p>
                    Compare valores em dias próximos
                    à data desejada, quando houver
                    flexibilidade no planejamento.
                </p>

                <h3>2. Considere o tempo de viagem</h3>

                <p>
                    Avalie conexões, escalas, horários
                    de chegada e o tempo necessário
                    para chegar à hospedagem.
                </p>

                <h3>3. Compare a tarifa completa</h3>

                <p>
                    Confira a inclusão de bagagem,
                    serviços adicionais e outras cobranças
                    antes de escolher a passagem.
                </p>

                <h3>4. Verifique as regras da compra</h3>

                <p>
                    Consulte as condições de cancelamento,
                    alteração e reembolso da tarifa escolhida.
                </p>

                <h3>5. Revise os dados antes de pagar</h3>

                <p>
                    Confira nomes, datas, horários, destino
                    e demais informações da reserva.
                </p>

            `,

            checklist: [
                "Comparar datas diferentes",
                "Analisar horários e conexões",
                "Verificar bagagem incluída",
                "Ler as regras da tarifa",
                "Conferir os dados dos passageiros"
            ],

            extra:
                "Não existe um dia da semana que garanta sempre a passagem mais barata. Compare preços e condições disponíveis para a sua viagem.",

            fontes: [
                fontes.anac,
                fontes.antt,
                fontes.consumidor
            ]

        },


        /* =================================================
           DICA 18 - ROTEIRO
        ================================================= */

        {

            id: "montar-roteiro",

            categoria: "planejamento",

            titulo: "Como montar um roteiro de viagem",

            descricao:
                "Organize seus passeios por dia e aproveite melhor o tempo no destino.",

            tempo: 3,

            palavrasChave:
                "roteiro atrações turismo passeios itinerário organização",

            conteudo: `

                <h3>1. Liste os lugares que deseja conhecer</h3>

                <p>
                    Pesquise atrações, parques, museus,
                    restaurantes e atividades de acordo
                    com seus interesses.
                </p>

                <h3>2. Organize as atrações por região</h3>

                <p>
                    Agrupe lugares próximos para diminuir
                    o tempo gasto com deslocamentos.
                </p>

                <h3>3. Confira horários e ingressos</h3>

                <p>
                    Consulte os canais oficiais das atrações
                    para verificar funcionamento, necessidade
                    de reserva e valores atualizados.
                </p>

                <h3>4. Deixe espaços livres</h3>

                <p>
                    Reserve tempo para descanso, refeições
                    e atividades que possam surgir
                    durante a viagem.
                </p>

                <h3>5. Prepare alternativas</h3>

                <p>
                    Tenha opções para dias de chuva,
                    mudanças de horários ou atrações
                    temporariamente indisponíveis.
                </p>

                <div class="exemplo-dica">

                    <h3>Exemplo de roteiro de três dias</h3>

                    <ul>
                        <li>
                            <strong>Dia 1:</strong>
                            chegada, hospedagem e passeio leve.
                        </li>

                        <li>
                            <strong>Dia 2:</strong>
                            principais atrações e gastronomia.
                        </li>

                        <li>
                            <strong>Dia 3:</strong>
                            atividades próximas e retorno.
                        </li>
                    </ul>

                </div>

            `,

            checklist: [
                "Listar as atrações desejadas",
                "Agrupar lugares próximos",
                "Consultar horários e ingressos",
                "Planejar momentos de descanso",
                "Preparar atividades alternativas"
            ],

            extra:
                "Utilize a página de Destinos do TripInsight para conhecer atrações e comparar informações antes de montar seu roteiro.",

            fontes: [
                fontes.turismo,
                fontes.cadastur
            ]

        }

    ];


    /* =====================================================
       ESTADO DA PÁGINA
    ===================================================== */

    let categoriaAtiva = "todas";

    let dicaAtual = null;

    let ultimoElementoFocado = null;

    let modal = null;

    let progressoTemporario = {};

    const CHAVE_CHECKLIST =
        "tripinsight_checklists_dicas";


    /* =====================================================
       FUNÇÕES AUXILIARES
    ===================================================== */

    function elemento(id) {

        return document.getElementById(id);

    }


    function normalizarTexto(texto) {

        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();

    }


    function escaparHTML(texto) {

        return String(texto ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    function obterUsuario() {

        try {

            const usuario = JSON.parse(
                localStorage.getItem("usuario")
            );

            return usuario && usuario.id
                ? usuario
                : null;

        } catch (erro) {

            return null;

        }

    }


    function usuarioEstaLogado() {

        return Boolean(obterUsuario());

    }


    function obterDica(id) {

        return dicas.find(
            (dica) => dica.id === id
        );

    }


    /* =====================================================
       ATUALIZAR BOTÃO VOLTAR
    ===================================================== */

    function atualizarAcesso() {

        const voltarContainer =
            elemento("voltarContainer");

        if (voltarContainer) {

            voltarContainer.hidden =
                usuarioEstaLogado();

        }

    }


    /* =====================================================
       GERAR CATEGORIAS
    ===================================================== */

    function renderizarCategorias() {

        const container =
            document.querySelector(".categorias");

        if (!container) {

            return;

        }

        container.innerHTML = `

            <button
                type="button"
                class="categoria ativo"
                data-categoria="todas"
                aria-pressed="true"
            >

                <i
                    class="fa-solid fa-border-all"
                    aria-hidden="true"
                ></i>

                Todas

            </button>

        `;

        Object.entries(categoriasDicas)
            .forEach(([id, categoria]) => {

                const botao =
                    document.createElement("button");

                botao.type = "button";

                botao.className = "categoria";

                botao.dataset.categoria = id;

                botao.setAttribute(
                    "aria-pressed",
                    "false"
                );

                botao.innerHTML = `

                    <i
                        class="fa-solid ${categoria.icone}"
                        aria-hidden="true"
                    ></i>

                    ${escaparHTML(categoria.nome)}

                `;

                container.appendChild(botao);

            });

        container.addEventListener(
            "click",
            (evento) => {

                const botao = evento.target.closest(
                    ".categoria"
                );

                if (!botao) {

                    return;

                }

                categoriaAtiva =
                    botao.dataset.categoria;

                atualizarCategorias();

                filtrarDicas();

            }
        );

    }


    function atualizarCategorias() {

        document
            .querySelectorAll(".categoria")
            .forEach((botao) => {

                const selecionada =
                    botao.dataset.categoria ===
                    categoriaAtiva;

                botao.classList.toggle(
                    "ativo",
                    selecionada
                );

                botao.setAttribute(
                    "aria-pressed",
                    String(selecionada)
                );

            });

    }


    /* =====================================================
       CRIAR CARTÃO DE DICA
    ===================================================== */

    function criarCardDica(dica) {

        const categoria =
            categoriasDicas[dica.categoria];

        const card =
            document.createElement("article");

        card.className = "card-dica";

        card.dataset.dica = dica.id;

        card.dataset.categoria =
            dica.categoria;

        card.dataset.titulo =
            dica.titulo;

        card.innerHTML = `

            <div
                class="icone icone-${dica.categoria}"
                aria-hidden="true"
            >

                <i class="fa-solid ${categoria.icone}"></i>

            </div>

            <span class="categoria-card">

                ${escaparHTML(categoria.nome)}

            </span>

            <h3>

                ${escaparHTML(dica.titulo)}

            </h3>

            <p>

                ${escaparHTML(dica.descricao)}

            </p>

            <div class="rodape-card">

                <span class="tempo-leitura">

                    <i
                        class="fa-regular fa-clock"
                        aria-hidden="true"
                    ></i>

                    ${dica.tempo} min

                </span>

                <a
                    href="?dica=${encodeURIComponent(dica.id)}"
                    class="ler-dica"
                    data-dica="${dica.id}"
                    aria-label="Ler dica: ${escaparHTML(dica.titulo)}"
                >

                    Ler dica →

                </a>

            </div>

        `;

        return card;

    }


    /* =====================================================
       RENDERIZAR TODAS AS DICAS
    ===================================================== */

    function renderizarDicas() {

        const lista =
            document.querySelector(".lista-dicas");

        if (!lista) {

            return;

        }

        const mensagemVazia =
            elemento("nenhumaDica");

        if (
            mensagemVazia &&
            lista.contains(mensagemVazia)
        ) {

            lista.after(mensagemVazia);

        }

        lista.innerHTML = "";

        const fragmento =
            document.createDocumentFragment();

        dicas.forEach((dica) => {

            fragmento.appendChild(
                criarCardDica(dica)
            );

        });

        lista.appendChild(fragmento);

        lista.addEventListener(
            "click",
            (evento) => {

                const botao =
                    evento.target.closest(".ler-dica");

                if (!botao) {

                    return;

                }

                evento.preventDefault();

                abrirDica(botao.dataset.dica);

            }
        );

    }


    /* =====================================================
       ATUALIZAR CONTADOR
    ===================================================== */

    function atualizarContador(total) {

        const contador =
            elemento("contadorDicas") ||
            document.querySelector(".contador-dicas");

        if (!contador) {

            return;

        }

        contador.textContent =
            total === 1
                ? "1 dica encontrada"
                : `${total} dicas encontradas`;

    }


    /* =====================================================
       FILTRAR DICAS
    ===================================================== */

    function filtrarDicas() {

        const pesquisa =
            elemento("pesquisaDica");

        const texto = normalizarTexto(
            pesquisa ? pesquisa.value : ""
        );

        let quantidade = 0;

        document
            .querySelectorAll(".card-dica")
            .forEach((card) => {

                const dica =
                    obterDica(card.dataset.dica);

                if (!dica) {

                    return;

                }

                const categoria =
                    categoriasDicas[dica.categoria];

                const textoPesquisavel =
                    normalizarTexto([

                        dica.titulo,

                        dica.descricao,

                        dica.palavrasChave,

                        categoria.nome,

                        dica.conteudo.replace(
                            /<[^>]*>/g,
                            " "
                        )

                    ].join(" "));

                const palavras = texto
                    .split(/\s+/)
                    .filter(Boolean);

                const correspondePesquisa =
                    palavras.every((palavra) => {

                        return textoPesquisavel.includes(
                            palavra
                        );

                    });

                const correspondeCategoria =

                    categoriaAtiva === "todas" ||

                    dica.categoria === categoriaAtiva;

                const visivel =

                    correspondePesquisa &&

                    correspondeCategoria;

                card.hidden = !visivel;

                card.style.display =
                    visivel ? "flex" : "none";

                if (visivel) {

                    quantidade++;

                }

            });

        const nenhumaDica =
            elemento("nenhumaDica");

        if (nenhumaDica) {

            nenhumaDica.hidden =
                quantidade !== 0;

            nenhumaDica.style.display =
                quantidade === 0
                    ? "block"
                    : "none";

        }

        atualizarContador(quantidade);

    }


    /* =====================================================
       LIMPAR FILTROS
    ===================================================== */

    function limparFiltros() {

        const pesquisa =
            elemento("pesquisaDica");

        if (pesquisa) {

            pesquisa.value = "";

        }

        categoriaAtiva = "todas";

        atualizarCategorias();

        filtrarDicas();

        pesquisa?.focus();

    }


    /* =====================================================
       CONFIGURAR PESQUISA
    ===================================================== */

    function configurarPesquisa() {

        const pesquisa =
            elemento("pesquisaDica");

        const buscar =
            elemento("buscarDica");

        const limpar =
            elemento("limparFiltros") ||
            document.querySelector(
                ".botao-limpar-filtros"
            );

        pesquisa?.addEventListener(
            "input",
            filtrarDicas
        );

        pesquisa?.addEventListener(
            "keydown",
            (evento) => {

                if (evento.key === "Enter") {

                    evento.preventDefault();

                    filtrarDicas();

                }

            }
        );

        buscar?.addEventListener(
            "click",
            filtrarDicas
        );

        limpar?.addEventListener(
            "click",
            limparFiltros
        );

    }


    /* =====================================================
       CRIAR E CONFIGURAR MODAL
    ===================================================== */

    function configurarModal() {

        const modalAnterior =
            elemento("modalDica") ||
            document.querySelector(".modal-dica");

        if (modalAnterior) {

            modalAnterior.remove();

        }

        modal =
            document.createElement("dialog");

        modal.id = "modalDica";

        modal.className = "modal-dica";

        modal.setAttribute(
            "aria-labelledby",
            "tituloModalDica"
        );

        modal.innerHTML = `

            <div class="modal-dica-container">

                <header class="modal-dica-cabecalho">

                    <div class="identificacao-modal">

                        <span class="marca-modal">

                            <i
                                class="fa-solid fa-compass"
                                aria-hidden="true"
                            ></i>

                            Guia do viajante

                        </span>

                    </div>

                    <button
                        type="button"
                        id="fecharModalDica"
                        class="botao-fechar-modal"
                        aria-label="Fechar dica"
                    >

                        <i
                            class="fa-solid fa-xmark"
                            aria-hidden="true"
                        ></i>

                    </button>

                </header>


                <div
                    class="modal-dica-corpo"
                    id="corpoModalDica"
                >

                    <div class="apresentacao-dica">

                        <div
                            id="iconeModalDica"
                            class="icone-modal-dica"
                            aria-hidden="true"
                        ></div>

                        <span
                            id="categoriaModalDica"
                            class="categoria-modal-dica"
                        ></span>

                        <h2
                            id="tituloModalDica"
                            tabindex="-1"
                        ></h2>

                        <p
                            id="descricaoModalDica"
                            class="descricao-modal-dica"
                        ></p>

                        <div class="metadados-dica">

                            <span>

                                <i
                                    class="fa-regular fa-clock"
                                    aria-hidden="true"
                                ></i>

                                <span id="tempoModalDica"></span>

                            </span>

                            <span>

                                <i
                                    class="fa-solid fa-book-open"
                                    aria-hidden="true"
                                ></i>

                                Guia prático

                            </span>

                        </div>

                    </div>


                    <article
                        id="conteudoModalDica"
                        class="conteudo-modal-dica"
                    ></article>


                    <section class="secao-checklist">

                        <div class="cabecalho-checklist">

                            <div>

                                <span class="tag-checklist">

                                    COLOQUE EM PRÁTICA

                                </span>

                                <h3>

                                    <i
                                        class="fa-solid fa-list-check"
                                        aria-hidden="true"
                                    ></i>

                                    Seu checklist

                                </h3>

                            </div>

                            <span
                                id="contadorChecklist"
                                class="contador-checklist"
                                aria-live="polite"
                            ></span>

                        </div>

                        <p>

                            Marque os itens que você já
                            concluiu. Seu progresso será
                            salvo neste navegador.

                        </p>

                        <progress
                            id="progressoChecklist"
                            class="progresso-checklist"
                            value="0"
                            max="100"
                            aria-label="Progresso do checklist"
                        ></progress>

                        <div
                            id="listaChecklist"
                            class="lista-checklist"
                        ></div>

                        <button
                            type="button"
                            id="reiniciarChecklist"
                            class="botao-reiniciar-checklist"
                        >

                            <i
                                class="fa-solid fa-rotate-left"
                                aria-hidden="true"
                            ></i>

                            Reiniciar checklist

                        </button>

                    </section>


                    <section class="dica-extra">

                        <div
                            class="icone-dica-extra"
                            aria-hidden="true"
                        >

                            <i class="fa-solid fa-lightbulb"></i>

                        </div>

                        <div>

                            <h3>

                                Dica extra do TripInsight

                            </h3>

                            <p id="textoDicaExtra"></p>

                        </div>

                    </section>


                    <section class="fontes-dica">

                        <h3>

                            <i
                                class="fa-solid fa-book"
                                aria-hidden="true"
                            ></i>

                            Fontes e referências

                        </h3>

                        <p>

                            Consulte os canais oficiais para
                            verificar regras, orientações e
                            informações atualizadas.

                        </p>

                        <ul id="listaFontesDica"></ul>

                    </section>


                    <section class="dicas-relacionadas">

                        <h3>Continue explorando</h3>

                        <div
                            id="listaDicasRelacionadas"
                            class="lista-dicas-relacionadas"
                        ></div>

                    </section>

                </div>


                <footer class="modal-dica-rodape">

                    <button
                        type="button"
                        id="voltarDicas"
                        class="botao-voltar-dicas"
                    >

                        <i
                            class="fa-solid fa-arrow-left"
                            aria-hidden="true"
                        ></i>

                        Voltar às dicas

                    </button>

                    <button
                        type="button"
                        id="compartilharDica"
                        class="botao-compartilhar-dica"
                    >

                        <i
                            class="fa-solid fa-share-nodes"
                            aria-hidden="true"
                        ></i>

                        Compartilhar

                    </button>

                </footer>


                <p
                    id="mensagemCompartilhamento"
                    class="mensagem-compartilhamento"
                    role="status"
                    aria-live="polite"
                ></p>

            </div>

        `;

        document.body.appendChild(modal);


        /* BOTÕES PARA FECHAR */

        elemento("fecharModalDica")
            .addEventListener("click", fecharDica);

        elemento("voltarDicas")
            .addEventListener("click", fecharDica);


        /* COMPARTILHAMENTO */

        elemento("compartilharDica")
            .addEventListener(
                "click",
                compartilharDica
            );


        /* REINICIAR CHECKLIST */

        elemento("reiniciarChecklist")
            .addEventListener(
                "click",
                reiniciarChecklist
            );


        /* FECHAR AO CLICAR FORA */

        modal.addEventListener(
            "click",
            (evento) => {

                if (evento.target !== modal) {

                    return;

                }

                const limites =
                    modal.getBoundingClientRect();

                const clicouFora =

                    evento.clientX < limites.left ||

                    evento.clientX > limites.right ||

                    evento.clientY < limites.top ||

                    evento.clientY > limites.bottom;

                if (clicouFora) {

                    fecharDica();

                }

            }
        );


        /* FECHAR COM ESC */

        modal.addEventListener(
            "cancel",
            (evento) => {

                evento.preventDefault();

                fecharDica();

            }
        );


        /* RESTAURAR FOCO */

        modal.addEventListener(
            "close",
            () => {

                if (modal.open) {

                    return;

                }

                dicaAtual = null;

                removerDicaDaURL();

                if (
                    ultimoElementoFocado &&
                    ultimoElementoFocado.isConnected
                ) {

                    ultimoElementoFocado.focus();

                }

                ultimoElementoFocado = null;

            }
        );

    }


    /* =====================================================
       ABRIR DICA
    ===================================================== */

    function abrirDica(id) {

        const dica = obterDica(id);

        if (!dica || !modal) {

            return;

        }

        if (!usuarioEstaLogado()) {
            direcionarLogin("Entre na sua conta para acessar o conteúdo completo das dicas de viagem.");
            return;
        }

        if (!modal.open) {

            ultimoElementoFocado =
                document.activeElement;

        }

        dicaAtual = dica;

        const categoria =
            categoriasDicas[dica.categoria];


        /* INFORMAÇÕES PRINCIPAIS */

        const icone =
            elemento("iconeModalDica");

        icone.className =
            `icone-modal-dica icone-${dica.categoria}`;

        icone.innerHTML = `

            <i class="fa-solid ${categoria.icone}"></i>

        `;

        elemento("categoriaModalDica")
            .textContent = categoria.nome;

        elemento("tituloModalDica")
            .textContent = dica.titulo;

        elemento("descricaoModalDica")
            .textContent = dica.descricao;

        elemento("tempoModalDica")
            .textContent =
                `${dica.tempo} min de leitura`;


        /* CONTEÚDO ESTÁTICO DA DICA */

        elemento("conteudoModalDica")
            .innerHTML = dica.conteudo;


        /* DICA EXTRA */

        elemento("textoDicaExtra")
            .textContent = dica.extra;


        /* OUTROS CONTEÚDOS */

        renderizarChecklist();

        renderizarFontes(dica);

        renderizarDicasRelacionadas(dica);

        mostrarMensagemCompartilhamento("");


        /* ABRIR MODAL */

        if (!modal.open) {

            modal.showModal();

        }

        atualizarURLDica(dica.id);

        elemento("tituloModalDica")
            .focus({
                preventScroll: true
            });

        elemento("corpoModalDica")
            .scrollTop = 0;

    }


    /* =====================================================
       FECHAR DICA
    ===================================================== */

    function fecharDica() {

        if (modal && modal.open) {

            modal.close();

        }

    }


    /* =====================================================
       GERENCIAR URL DA DICA
    ===================================================== */

    function atualizarURLDica(id) {

        const url =
            new URL(window.location.href);

        url.searchParams.set("dica", id);

        window.history.replaceState(
            window.history.state,
            "",
            url.href
        );

    }


    function removerDicaDaURL() {

        const url =
            new URL(window.location.href);

        url.searchParams.delete("dica");

        window.history.replaceState(
            window.history.state,
            "",
            url.href
        );

    }


    function verificarDicaNaURL() {

        const parametros =
            new URLSearchParams(
                window.location.search
            );

        const id = parametros.get("dica");

        if (id && obterDica(id)) {

            abrirDica(id);

        }

    }


    /* =====================================================
       ARMAZENAMENTO DOS CHECKLISTS
    ===================================================== */

    function obterChaveUsuario() {

        const usuario = obterUsuario();

        return usuario
            ? String(usuario.id)
            : null;

    }


    function carregarChecklists() {

        try {

            const dados = JSON.parse(
                localStorage.getItem(
                    CHAVE_CHECKLIST
                ) || "{}"
            );

            if (
                dados &&
                typeof dados === "object" &&
                !Array.isArray(dados)
            ) {

                return dados;

            }

            return {};

        } catch (erro) {

            return {};

        }

    }


    function obterProgresso(idDica) {

        const chaveUsuario =
            obterChaveUsuario();

        if (!chaveUsuario) {

            return [];

        }

        const chaveTemporaria =
            `${chaveUsuario}:${idDica}`;

        if (
            Object.prototype.hasOwnProperty.call(
                progressoTemporario,
                chaveTemporaria
            )
        ) {

            return progressoTemporario[
                chaveTemporaria
            ];

        }

        const dados =
            carregarChecklists();

        const progresso =
            dados[chaveUsuario]?.[idDica];

        return Array.isArray(progresso)
            ? progresso
            : [];

    }


    function salvarProgresso(idDica, progresso) {

        const chaveUsuario =
            obterChaveUsuario();

        if (!chaveUsuario) {

            return false;

        }

        const dados =
            carregarChecklists();

        if (
            !dados[chaveUsuario] ||
            typeof dados[chaveUsuario] !== "object" ||
            Array.isArray(dados[chaveUsuario])
        ) {

            dados[chaveUsuario] = {};

        }

        dados[chaveUsuario][idDica] =
            progresso;

        const chaveTemporaria =
            `${chaveUsuario}:${idDica}`;

        try {

            localStorage.setItem(

                CHAVE_CHECKLIST,

                JSON.stringify(dados)

            );

            delete progressoTemporario[
                chaveTemporaria
            ];

            return true;

        } catch (erro) {

            progressoTemporario[
                chaveTemporaria
            ] = progresso;

            return false;

        }

    }


    /* =====================================================
       RENDERIZAR CHECKLIST
    ===================================================== */

    function renderizarChecklist() {

        if (!dicaAtual) {

            return;

        }

        const lista =
            elemento("listaChecklist");

        const progresso =
            obterProgresso(dicaAtual.id);

        lista.innerHTML = "";

        dicaAtual.checklist.forEach(
            (texto, indice) => {

                const item =
                    document.createElement("label");

                item.className = "item-checklist";

                const checkbox =
                    document.createElement("input");

                checkbox.type = "checkbox";

                checkbox.dataset.indice =
                    String(indice);

                checkbox.checked =
                    progresso.includes(indice);

                const descricao =
                    document.createElement("span");

                descricao.textContent = texto;

                item.classList.toggle(
                    "concluido",
                    checkbox.checked
                );

                item.append(
                    checkbox,
                    descricao
                );

                checkbox.addEventListener(
                    "change",
                    atualizarChecklist
                );

                lista.appendChild(item);

            }
        );

        atualizarBarraChecklist();

    }


    /* =====================================================
       ATUALIZAR CHECKLIST
    ===================================================== */

    function atualizarChecklist() {
        if (!dicaAtual) return false;
        if (!usuarioEstaLogado() || obterChaveUsuario() !== usuarioInicial) {
            fecharDica();
            direcionarLogin("Entre na sua conta para salvar seu checklist.");
            return false;
        }
        const lista = elemento("listaChecklist");
        const anterior = obterProgresso(dicaAtual.id);
        const selecionados = [];
        lista.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.closest(".item-checklist").classList.toggle("concluido", checkbox.checked);
            if (checkbox.checked) selecionados.push(Number(checkbox.dataset.indice));
        });
        const salvou = salvarProgresso(dicaAtual.id, selecionados);
        atualizarBarraChecklist();
        if (!salvou) {
            mostrarMensagemCompartilhamento("Não foi possível salvar o checklist permanentemente. Seu progresso será mantido temporariamente nesta página.", "erro");
            return false;
        }
        if (selecionados.length === dicaAtual.checklist.length && anterior.length !== dicaAtual.checklist.length) {
            mostrarMensagemCompartilhamento("Parabéns! Você concluiu todos os itens do checklist.", "sucesso");
        }
        return true;
    }


    /* =====================================================
       ATUALIZAR BARRA DE PROGRESSO
    ===================================================== */

    function atualizarBarraChecklist() {

        if (!dicaAtual) {

            return;

        }

        const lista =
            elemento("listaChecklist");

        const total =
            dicaAtual.checklist.length;

        const concluidos =
            lista.querySelectorAll(
                'input[type="checkbox"]:checked'
            ).length;

        const porcentagem =
            total > 0
                ? Math.round(
                    concluidos / total * 100
                )
                : 0;

        const contador =
            elemento("contadorChecklist");

        const barra =
            elemento("progressoChecklist");

        contador.textContent =
            `${concluidos} de ${total}`;

        barra.max = 100;

        barra.value = porcentagem;

        barra.classList.toggle(
            "concluido",
            porcentagem === 100
        );

        barra.setAttribute(
            "aria-valuetext",
            `${porcentagem}% concluído`
        );

        if (porcentagem === 100) {

            contador.textContent =
                "Checklist concluído!";

        }

    }


    /* =====================================================
       REINICIAR CHECKLIST
    ===================================================== */

    let reiniciandoChecklist = false;

    async function reiniciarChecklist() {
        if (!dicaAtual || reiniciandoChecklist || !usuarioEstaLogado()) return;
        const dicaId = dicaAtual.id;
        const usuarioId = obterChaveUsuario();
        const lista = elemento("listaChecklist");
        if (!lista.querySelector('input[type="checkbox"]:checked')) {
            mostrarMensagemCompartilhamento("Seu checklist já está vazio.", "info");
            return;
        }
        if (!window.TripAvisos) {
            mostrarMensagemCompartilhamento("Não foi possível abrir a confirmação. Atualize a página.", "erro");
            return;
        }
        const botao = elemento("reiniciarChecklist");
        reiniciandoChecklist = true;
        botao.disabled = true;
        try {
            const confirmou = await window.TripAvisos.confirmar({
                titulo: "Reiniciar checklist?",
                mensagem: "Todos os itens marcados nesta dica serão desmarcados.",
                textoCancelar: "Manter progresso",
                textoConfirmar: "Reiniciar checklist",
                perigoso: true
            });
            if (!confirmou || !modal?.open || dicaAtual?.id !== dicaId || obterChaveUsuario() !== usuarioId || usuarioInicial !== usuarioId) return;
            lista.querySelectorAll('input[type="checkbox"]').forEach(checkbox => { checkbox.checked = false; });
            if (atualizarChecklist()) mostrarMensagemCompartilhamento("Checklist reiniciado com sucesso!", "sucesso");
        } catch (erro) {
            console.error("Erro ao reiniciar checklist:", erro);
            mostrarMensagemCompartilhamento("Não foi possível reiniciar o checklist.", "erro");
        } finally {
            reiniciandoChecklist = false;
            botao.disabled = false;
        }
    }


    /* =====================================================
       RENDERIZAR FONTES
    ===================================================== */

    function renderizarFontes(dica) {

        const lista =
            elemento("listaFontesDica");

        lista.innerHTML = "";

        dica.fontes.forEach((fonte) => {

            const item =
                document.createElement("li");

            const link =
                document.createElement("a");

            link.href = fonte.url;

            link.target = "_blank";

            link.rel = "noopener noreferrer";

            const icone =
                document.createElement("i");

            icone.className =
                "fa-solid fa-arrow-up-right-from-square";

            icone.setAttribute(
                "aria-hidden",
                "true"
            );

            const nome =
                document.createElement("span");

            nome.textContent = fonte.nome;

            link.append(
                icone,
                nome
            );

            item.appendChild(link);

            lista.appendChild(item);

        });

    }


    /* =====================================================
       DICAS RELACIONADAS
    ===================================================== */

    function renderizarDicasRelacionadas(dica) {

        const lista =
            elemento("listaDicasRelacionadas");

        lista.innerHTML = "";

        const mesmaCategoria =
            dicas.filter((item) => {

                return (

                    item.id !== dica.id &&

                    item.categoria === dica.categoria

                );

            });

        const outrasCategorias =
            dicas.filter((item) => {

                return (

                    item.id !== dica.id &&

                    item.categoria !== dica.categoria

                );

            });

        const relacionadas = [

            ...mesmaCategoria,

            ...outrasCategorias

        ].slice(0, 2);

        relacionadas.forEach((item) => {

            const categoria =
                categoriasDicas[item.categoria];

            const botao =
                document.createElement("button");

            botao.type = "button";

            botao.className =
                "card-dica-relacionada";

            botao.innerHTML = `

                <i
                    class="fa-solid ${categoria.icone}"
                    aria-hidden="true"
                ></i>

                <h4>

                    ${escaparHTML(item.titulo)}

                </h4>

                <span>

                    Ler dica →

                </span>

            `;

            botao.addEventListener(
                "click",
                () => {

                    abrirDica(item.id);

                }
            );

            lista.appendChild(botao);

        });

    }


    /* =====================================================
       MENSAGENS DE COMPARTILHAMENTO
    ===================================================== */

    function mostrarMensagemCompartilhamento(texto, tipo = "") {
        const mensagem = elemento("mensagemCompartilhamento");
        if (mensagem) {
            mensagem.textContent = "";
            mensagem.className = "mensagem-compartilhamento";
        }
        if (!texto) return;
        if (window.TripAvisos) {
            window.TripAvisos.mostrar(texto, { tipo: tipo || "info" });
        } else if (mensagem) {
            mensagem.textContent = texto;
            if (tipo) mensagem.classList.add(tipo);
        }
    }


    /* =====================================================
       COMPARTILHAR DICA
    ===================================================== */

    let compartilhandoDica = false;

    async function compartilharDica() {
        if (!dicaAtual || compartilhandoDica) return;
        const dica = dicaAtual;
        const usuarioId = obterChaveUsuario();
        const url = new URL(window.location.href);
        url.searchParams.set("dica", dica.id);
        const dados = { title: `${dica.titulo} | TripInsight`, text: dica.descricao, url: url.href };
        const botao = elemento("compartilharDica");
        compartilhandoDica = true;
        botao.disabled = true;
        const contextoValido = () => modal?.open && dicaAtual?.id === dica.id && obterChaveUsuario() === usuarioId;
        try {
            if (navigator.share) {
                try {
                    await navigator.share(dados);
                    if (contextoValido()) mostrarMensagemCompartilhamento("Compartilhamento realizado!", "sucesso");
                    return;
                } catch (erro) {
                    if (erro.name === "AbortError") return;
                }
            }
            if (!contextoValido()) return;
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url.href);
                if (contextoValido()) mostrarMensagemCompartilhamento("Link da dica copiado com sucesso!", "sucesso");
                return;
            }
            mostrarLinkManual(url.href);
        } catch (erro) {
            if (contextoValido()) mostrarLinkManual(url.href);
        } finally {
            compartilhandoDica = false;
            botao.disabled = false;
        }
    }


    /* =====================================================
       ALTERNATIVA PARA COPIAR O LINK
    ===================================================== */

    function mostrarLinkManual(url) {
        if (window.TripAvisos) {
            window.TripAvisos.mostrar("Não foi possível copiar o link automaticamente. Utilize o campo para copiá-lo manualmente.", { tipo: "atencao" });
        }

        const mensagem =
            elemento("mensagemCompartilhamento");

        mensagem.className =
            "mensagem-compartilhamento";

        mensagem.textContent =
            "Copie o link abaixo para compartilhar:";

        const campo =
            document.createElement("input");

        campo.type = "text";

        campo.value = url;

        campo.readOnly = true;

        campo.setAttribute(
            "aria-label",
            "Link para compartilhar a dica"
        );

        campo.style.width = "100%";

        campo.style.marginTop = "8px";

        campo.style.padding = "10px";

        campo.style.borderRadius = "8px";

        campo.style.border =
            "1px solid var(--dicas-borda)";

        campo.style.background =
            "var(--dicas-superficie)";

        campo.style.color =
            "var(--dicas-texto)";

        mensagem.appendChild(campo);

        campo.focus();

        campo.select();

    }


    /* =====================================================
       ACESSO À PÁGINA DE EXPERIÊNCIAS
    ===================================================== */

    function direcionarLogin(mensagem) {
        if (window.TripAvisos) {
            window.TripAvisos.redirecionar("login.html", mensagem, { tipo: "info" });
        } else {
            window.location.href = "login.html";
        }
    }

    function configurarBannerExperiencias() {
        const botao = document.querySelector(".botao-explorar-experiencias");
        if (!botao) return;
        botao.addEventListener("click", evento => {
            evento.preventDefault();
            if (usuarioEstaLogado()) {
                window.location.href = "experiencias.html";
            } else {
                direcionarLogin("Entre na sua conta para explorar as experiências de outros viajantes.");
            }
        });
    }


    /* =====================================================
       SINCRONIZAR SESSÃO
    ===================================================== */

    let usuarioInicial =
        obterChaveUsuario();

    function verificarSessao() {

        const usuarioAtual =
            obterChaveUsuario();

        if (usuarioInicial !== usuarioAtual) {

            fecharDica();

            usuarioInicial = usuarioAtual;

            progressoTemporario = {};

        }

        atualizarAcesso();

    }


    window.addEventListener(
        "storage",
        (evento) => {

            if (
                evento.key === "usuario" ||
                evento.key === null
            ) {

                verificarSessao();

            }

            if (
                evento.key === CHAVE_CHECKLIST &&
                dicaAtual &&
                modal?.open
            ) {

                renderizarChecklist();

            }

        }
    );


    window.addEventListener(
        "pageshow",
        verificarSessao
    );


    /* =====================================================
       INICIALIZAÇÃO
    ===================================================== */

    function iniciarPaginaDicas() {

        atualizarAcesso();

        renderizarCategorias();

        renderizarDicas();

        configurarPesquisa();

        configurarModal();

        configurarBannerExperiencias();

        filtrarDicas();

        verificarDicaNaURL();

    }


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarPaginaDicas,
            { once: true }
        );

    } else {

        iniciarPaginaDicas();

    }


    /* =====================================================
       FIM - TRIPINSIGHT
    ===================================================== */

})();
