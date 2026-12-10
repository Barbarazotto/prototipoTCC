from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP
from math import ceil

from precos_destinos import obter_precos_destino

from schemas import (
    EstimativaViagemCreate,
    EstimativaViagemResponse
)


# =====================================================
# CONFIGURAÇÕES MONETÁRIAS
# =====================================================

ZERO = Decimal("0.00")

CENTAVOS = Decimal("0.01")

CATEGORIAS = (
    "hospedagem",
    "alimentacao",
    "transporte",
    "passeios",
    "passagens",
    "taxas",
    "outros"
)


# =====================================================
# FUNÇÕES AUXILIARES
# =====================================================

def moeda(valor):

    if valor is None:
        return None

    return Decimal(str(valor)).quantize(
        CENTAVOS,
        rounding=ROUND_HALF_UP
    )


def serializar_dados(valor):

    # CONVERTER VALORES MONETÁRIOS

    if isinstance(valor, Decimal):
        return str(valor)

    # CONVERTER DATAS E HORÁRIOS

    if isinstance(valor, (datetime, date)):
        return valor.isoformat()

    # CONVERTER DICIONÁRIOS

    if isinstance(valor, dict):

        return {
            chave: serializar_dados(item)
            for chave, item in valor.items()
        }

    # CONVERTER LISTAS E TUPLAS

    if isinstance(valor, (list, tuple)):

        return [
            serializar_dados(item)
            for item in valor
        ]

    # PRESERVAR OS DEMAIS TIPOS

    return valor


# =====================================================
# CRIAR CUSTO POR CATEGORIA
# =====================================================

def criar_custo(
    minimo=None,
    maximo=None,
    status="calculado",
    unidade=None,
    descricao=None,
    observacao=None
):

    minimo = moeda(minimo)
    maximo = moeda(maximo)

    referencia = None

    if minimo is not None and maximo is not None:

        referencia = moeda(
            (minimo + maximo) / Decimal("2")
        )

    return {
        "minimo": minimo,
        "maximo": maximo,
        "referencia": referencia,
        "status": status,
        "unidade": unidade,
        "descricao": descricao,
        "observacao": observacao
    }


def custo_gratuito(descricao=None):

    return criar_custo(
        ZERO,
        ZERO,
        status="gratuito",
        descricao=descricao
    )


def custo_personalizado(valor, descricao=None):

    return criar_custo(
        valor,
        valor,
        status="personalizado",
        descricao=descricao
    )


def custo_indisponivel(descricao=None):

    return criar_custo(
        status="indisponivel",
        descricao=descricao
    )


# =====================================================
# MULTIPLICAR FAIXAS DE PREÇOS
# =====================================================

def calcular_faixa(
    faixa_preco,
    quantidade,
    descricao=None,
    unidade=None
):

    if quantidade == 0:

        return custo_gratuito(descricao)

    if faixa_preco is None:

        return custo_indisponivel(descricao)

    quantidade = Decimal(str(quantidade))

    minimo = (
        faixa_preco["minimo"] * quantidade
    )

    maximo = None

    if faixa_preco["maximo"] is not None:

        maximo = (
            faixa_preco["maximo"] * quantidade
        )

    return criar_custo(
        minimo,
        maximo,
        unidade=unidade,
        descricao=descricao
    )


# =====================================================
# SOMAR CUSTOS
# =====================================================

def somar_custos(custos, descricao=None):

    if not custos:

        return custo_gratuito(descricao)

    minimo = ZERO
    maximo = ZERO

    possui_pendencia = False
    possui_maximo = True

    for custo in custos:

        if custo["minimo"] is None:

            possui_pendencia = True

        else:

            minimo += custo["minimo"]

        if custo["maximo"] is None:

            possui_maximo = False

        else:

            maximo += custo["maximo"]

        if custo["status"] in (
            "indisponivel",
            "parcial"
        ):

            possui_pendencia = True

    if possui_pendencia:

        return criar_custo(
            minimo,
            None,
            status="parcial",
            descricao=descricao
        )

    return criar_custo(
        minimo,
        maximo if possui_maximo else None,
        descricao=descricao
    )


# =====================================================
# CALCULAR HOSPEDAGEM
# =====================================================

def calcular_hospedagem(dados, destino):

    if dados.quantidade_noites == 0:

        return custo_gratuito(
            "Viagem sem pernoite."
        )

    if dados.hospedagem_gratuita:

        return custo_gratuito(
            "Hospedagem gratuita informada."
        )

    personalizado = (
        dados.valores_personalizados.hospedagem
    )

    if personalizado is not None:

        return custo_personalizado(
            personalizado,
            "Valor total informado pelo viajante."
        )

    preco = destino["hospedagem"].get(
        dados.estilo_viagem
    )

    quantidade_diarias = (
        dados.quantidade_quartos
        * dados.quantidade_noites
    )

    return calcular_faixa(
        preco,
        quantidade_diarias,
        descricao=(
            f"{dados.quantidade_quartos} quarto(s) "
            f"por {dados.quantidade_noites} noite(s)."
        ),
        unidade="quarto_noite"
    )


# =====================================================
# CALCULAR ALIMENTAÇÃO
# =====================================================

def calcular_alimentacao(dados, destino):

    if dados.alimentacao_inclusa:

        return custo_gratuito(
            "Alimentação totalmente inclusa."
        )

    personalizado = (
        dados.valores_personalizados.alimentacao
    )

    if personalizado is not None:

        return custo_personalizado(
            personalizado,
            "Valor total informado pelo viajante."
        )

    viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    preco = destino["alimentacao"].get(
        dados.estilo_viagem
    )

    return calcular_faixa(
        preco,
        viajantes * dados.quantidade_dias,
        descricao=(
            f"Alimentação para {viajantes} "
            f"viajante(s) durante "
            f"{dados.quantidade_dias} dia(s)."
        ),
        unidade="pessoa_dia"
    )


# =====================================================
# LOCALIZAR ITEM NA BASE DE PREÇOS
# =====================================================

def localizar_item(itens, identificador):

    for item in itens:

        if item["id"] == identificador:

            return item

    raise ValueError(
        f"Item não encontrado: {identificador}."
    )


# =====================================================
# CALCULAR TRANSFER INDIVIDUAL
# =====================================================

def calcular_transfer(
    selecao,
    dados,
    destino,
    avisos
):

    transfer = localizar_item(
        destino["transfers"],
        selecao.transfer_id
    )

    if selecao.valor_personalizado is not None:

        return custo_personalizado(
            selecao.valor_personalizado,
            transfer["nome"]
        )

    total_viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    viajantes = (
        selecao.quantidade_viajantes
        if selecao.quantidade_viajantes is not None
        else total_viajantes
    )

    pacotes = ceil(
        selecao.quantidade_trechos
        / transfer["trechos_incluidos"]
    )

    unidade = transfer["unidade"]

    if unidade == "pessoa":

        quantidade = viajantes * pacotes

        if dados.quantidade_criancas:

            avisos.append(
                f"{transfer['nome']}: a tarifa "
                "por pessoa foi aplicada também "
                "às crianças."
            )

    elif unidade in ("veiculo", "grupo"):

        capacidade = transfer.get("capacidade")

        veiculos = selecao.quantidade_veiculos

        if capacidade is not None:

            minimo_veiculos = ceil(
                viajantes / capacidade
            )

            if veiculos is None:

                veiculos = minimo_veiculos

            elif veiculos < minimo_veiculos:

                raise ValueError(
                    "Quantidade insuficiente de "
                    "veículos para o transfer."
                )

        elif veiculos is None:

            avisos.append(
                f"{transfer['nome']}: capacidade "
                "do veículo não confirmada."
            )

            return custo_indisponivel(
                transfer["nome"]
            )

        else:

            avisos.append(
                f"{transfer['nome']}: confirme "
                "a capacidade dos veículos."
            )

        quantidade = veiculos * pacotes

    else:

        raise ValueError(
            "Unidade de cobrança inválida."
        )

    return calcular_faixa(
        transfer["preco"],
        quantidade,
        descricao=transfer["nome"],
        unidade=unidade
    )


# =====================================================
# CALCULAR TRANSPORTE
# =====================================================

def calcular_transporte(
    dados,
    destino,
    avisos
):

    personalizado = (
        dados.valores_personalizados.transporte
    )

    if dados.tipo_transporte == "sem_custo":

        return custo_gratuito(
            "Transporte sem custo informado."
        )

    if personalizado is not None:

        if dados.transfers_selecionados:

            avisos.append(
                "O valor personalizado de transporte "
                "substitui todos os custos de "
                "transporte e transfers."
            )

        return custo_personalizado(
            personalizado,
            "Custo total de transporte informado."
        )

    viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    custos = []

    if dados.tipo_transporte == "estimativa_padrao":

        preco = destino["transporte"].get(
            dados.estilo_viagem
        )

        custos.append(
            calcular_faixa(
                preco,
                viajantes * dados.quantidade_dias,
                descricao="Transporte local diário.",
                unidade="pessoa_dia"
            )
        )

    elif dados.tipo_transporte == "transfer":

        if not dados.transfers_selecionados:

            custos.append(
                custo_indisponivel(
                    "Nenhum transfer selecionado."
                )
            )

        else:

            custos.append(
                custo_indisponivel(
                    "Transporte local adicional "
                    "não informado."
                )
            )

    else:

        custos.append(
            custo_indisponivel(
                "Não há tarifa específica para "
                "o meio de transporte selecionado."
            )
        )

        avisos.append(
            "Informe um valor personalizado para "
            "o meio de transporte escolhido."
        )

    for selecao in dados.transfers_selecionados:

        custos.append(
            calcular_transfer(
                selecao,
                dados,
                destino,
                avisos
            )
        )

    return somar_custos(
        custos,
        "Transporte local e transfers."
    )


# =====================================================
# OBTER PREÇO DO PASSEIO POR TEMPORADA
# =====================================================

def obter_preco_passeio(
    passeio,
    destino_slug,
    temporada
):

    preco = passeio["preco"]

    passeios_sazonais = (
        "gruta-lago-azul",
        "rio-da-prata"
    )

    if (
        destino_slug == "bonito"
        and passeio["id"] in passeios_sazonais
    ):

        if temporada == "baixa":

            return {
                "minimo": preco["minimo"],
                "maximo": preco["minimo"]
            }

        if (
            temporada == "alta"
            and preco["maximo"] is not None
        ):

            return {
                "minimo": preco["maximo"],
                "maximo": preco["maximo"]
            }

    return preco


# =====================================================
# CALCULAR PASSEIO INDIVIDUAL
# =====================================================

def calcular_passeio(
    selecao,
    dados,
    destino,
    avisos
):

    passeio = localizar_item(
        destino["passeios"],
        selecao.passeio_id
    )

    if selecao.valor_personalizado is not None:

        return custo_personalizado(
            selecao.valor_personalizado,
            passeio["nome"]
        )

    if passeio["gratuito"]:

        return custo_gratuito(
            passeio["nome"]
        )

    adultos = (
        dados.quantidade_adultos
        if selecao.quantidade_adultos is None
        else selecao.quantidade_adultos
    )

    indices_criancas = (
        list(range(dados.quantidade_criancas))
        if selecao.indices_criancas is None
        else selecao.indices_criancas
    )

    idades = [
        dados.idades_criancas[indice]
        for indice in indices_criancas
    ]

    participantes = adultos + len(idades)

    visitas = selecao.quantidade_visitas

    preco = obter_preco_passeio(
        passeio,
        dados.destino_slug,
        dados.temporada
    )

    unidade = passeio["unidade"]

    # COBRANÇA POR PESSOA

    if unidade == "pessoa":

        custos = []

        if adultos > 0:

            custos.append(
                calcular_faixa(
                    preco,
                    adultos * visitas
                )
            )

        tarifa_infantil = passeio.get("infantil")

        for idade in idades:

            if (
                tarifa_infantil is not None
                and tarifa_infantil["idade_minima"]
                <= idade
                <= tarifa_infantil["idade_maxima"]
            ):

                preco_crianca = (
                    tarifa_infantil["preco"]
                )

            else:

                preco_crianca = preco

                avisos.append(
                    f"{passeio['nome']}: tarifa "
                    f"infantil para {idade} ano(s) "
                    "não confirmada. Foi utilizada "
                    "a tarifa adulta como referência."
                )

            custos.append(
                calcular_faixa(
                    preco_crianca,
                    visitas
                )
            )

        return somar_custos(
            custos,
            passeio["nome"]
        )

    # COBRANÇA POR GRUPO OU VEÍCULO

    if unidade in ("veiculo", "grupo"):

        capacidade = passeio.get("capacidade")

        grupos = selecao.quantidade_grupos

        if capacidade is not None:

            minimo_grupos = ceil(
                participantes / capacidade
            )

            if grupos is None:

                grupos = minimo_grupos

            elif grupos < minimo_grupos:

                raise ValueError(
                    f"{passeio['nome']}: quantidade "
                    "insuficiente de grupos ou veículos."
                )

        elif grupos is None:

            avisos.append(
                f"{passeio['nome']}: informe a "
                "quantidade de grupos ou o valor "
                "personalizado."
            )

            return custo_indisponivel(
                passeio["nome"]
            )

        else:

            avisos.append(
                f"{passeio['nome']}: confirme "
                "a capacidade com o fornecedor."
            )

        return calcular_faixa(
            preco,
            grupos * visitas,
            descricao=passeio["nome"],
            unidade=unidade
        )

    raise ValueError(
        "Unidade de cobrança do passeio inválida."
    )


# =====================================================
# CALCULAR TODOS OS PASSEIOS
# =====================================================

def calcular_passeios(
    dados,
    destino,
    avisos
):

    personalizado = (
        dados.valores_personalizados.passeios
    )

    if personalizado is not None:

        return custo_personalizado(
            personalizado,
            "Valor total dos passeios informado."
        )

    if not dados.passeios_selecionados:

        return custo_gratuito(
            "Nenhum passeio selecionado."
        )

    custos = []

    for selecao in dados.passeios_selecionados:

        custos.append(
            calcular_passeio(
                selecao,
                dados,
                destino,
                avisos
            )
        )

    return somar_custos(
        custos,
        "Total dos passeios selecionados."
    )


# =====================================================
# CALCULAR PASSAGENS
# =====================================================

def calcular_passagens(dados):

    if dados.valor_passagens is None:

        return criar_custo(
            status="nao_incluido",
            descricao=(
                "Passagens de ida e volta "
                "não informadas."
            )
        )

    return custo_personalizado(
        dados.valor_passagens,
        "Passagens de todos os viajantes."
    )


# =====================================================
# CALCULAR TAXAS
# =====================================================

def calcular_taxas(
    dados,
    destino,
    avisos
):

    personalizado = (
        dados.valores_personalizados.taxas
    )

    if personalizado is not None:

        return custo_personalizado(
            personalizado,
            "Valor das taxas informado."
        )

    custos = []

    viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    for taxa in destino["taxas"]:

        unidade = taxa["unidade"]

        if unidade == "pessoa_dia_passeio":

            quantidade = (
                viajantes * dados.dias_passeios
            )

            if quantidade > 0:

                avisos.append(
                    f"{taxa['nome']}: cálculo "
                    "considera todos os viajantes. "
                    "Confirme possíveis isenções "
                    "e ajuste o valor se necessário."
                )

        elif unidade == "pessoa_dia":

            quantidade = (
                viajantes * dados.quantidade_dias
            )

        elif unidade == "pessoa":

            quantidade = viajantes

        elif unidade == "grupo":

            quantidade = 1

        else:

            custos.append(
                custo_indisponivel(
                    taxa["nome"]
                )
            )

            continue

        custos.append(
            calcular_faixa(
                taxa["preco"],
                quantidade,
                descricao=taxa["nome"],
                unidade=unidade
            )
        )

    return somar_custos(
        custos,
        "Taxas adicionais cadastradas."
    )


# =====================================================
# VALIDAR IDENTIFICADORES SELECIONADOS
# =====================================================

def validar_itens_destino(dados, destino):

    for selecao in dados.passeios_selecionados:

        localizar_item(
            destino["passeios"],
            selecao.passeio_id
        )

    for selecao in dados.transfers_selecionados:

        localizar_item(
            destino["transfers"],
            selecao.transfer_id
        )


# =====================================================
# CALCULAR ESTIMATIVA COMPLETA
# =====================================================

def calcular_estimativa_viagem(dados):

    if not isinstance(
        dados,
        EstimativaViagemCreate
    ):

        dados = EstimativaViagemCreate.model_validate(
            dados
        )

    destino = obter_precos_destino(
        dados.destino_slug
    )

    if destino is None:

        raise ValueError(
            "Destino não encontrado na base de preços."
        )

    validar_itens_destino(dados, destino)

    avisos = [
        destino["aviso"]
    ]

    if destino.get("status_verificacao") == "preliminar":

        avisos.append(
            "A base de preços ainda está em "
            "verificação. Confirme os valores "
            "com os fornecedores antes da viagem."
        )

    cidade_base = (
        dados.cidade_base
        or destino.get("cidade_base_referencia")
    )

    cidade_base_referencia = destino.get(
        "cidade_base_referencia"
    )

    if (
        cidade_base_referencia
        and cidade_base
        and cidade_base.casefold()
        != cidade_base_referencia.casefold()
    ):

        avisos.append(
            "Os preços disponíveis utilizam "
            f"{cidade_base_referencia} como referência, "
            "não a cidade-base selecionada."
        )

    if (
        dados.quantidade_criancas > 0
        and not dados.alimentacao_inclusa
        and dados.valores_personalizados.alimentacao
        is None
    ):

        avisos.append(
            "A alimentação utiliza a mesma referência "
            "diária para adultos e crianças."
        )

    # CALCULAR CATEGORIAS

    custos = {

        "hospedagem": calcular_hospedagem(
            dados,
            destino
        ),

        "alimentacao": calcular_alimentacao(
            dados,
            destino
        ),

        "transporte": calcular_transporte(
            dados,
            destino,
            avisos
        ),

        "passeios": calcular_passeios(
            dados,
            destino,
            avisos
        ),

        "passagens": calcular_passagens(
            dados
        ),

        "taxas": calcular_taxas(
            dados,
            destino,
            avisos
        ),

        "outros": custo_personalizado(
            dados.valor_outros,
            "Outros gastos informados."
        )

    }

    # IDENTIFICAR CATEGORIAS PENDENTES

    categorias_pendentes = []

    for categoria, custo in custos.items():

        if custo["status"] in (
            "indisponivel",
            "nao_incluido",
            "parcial"
        ):

            categorias_pendentes.append(
                categoria
            )

    estimativa_parcial = bool(
        categorias_pendentes
    )

    # SOMAR VALORES CONHECIDOS

    total_minimo = ZERO

    for custo in custos.values():

        if custo["minimo"] is not None:

            total_minimo += custo["minimo"]

    total_minimo = moeda(total_minimo)

    # CALCULAR LIMITE MÁXIMO

    total_maximo = None

    if not estimativa_parcial:

        todos_possuem_maximo = all(
            custo["maximo"] is not None
            for custo in custos.values()
        )

        if todos_possuem_maximo:

            total_maximo = moeda(
                sum(
                    (
                        custo["maximo"]
                        for custo in custos.values()
                    ),
                    ZERO
                )
            )

    # CALCULAR VALOR DE REFERÊNCIA

    total_referencia = None

    if total_maximo is not None:

        total_referencia = moeda(
            (
                total_minimo + total_maximo
            ) / Decimal("2")
        )

    # CALCULAR MÉDIAS

    quantidade_viajantes = (
        dados.quantidade_adultos
        + dados.quantidade_criancas
    )

    estimativa_por_pessoa = None

    estimativa_por_dia = None

    if total_referencia is not None:

        estimativa_por_pessoa = moeda(
            total_referencia
            / Decimal(quantidade_viajantes)
        )

        estimativa_por_dia = moeda(
            total_referencia
            / Decimal(dados.quantidade_dias)
        )

    # AVISOS SOBRE OS TOTAIS

    if estimativa_parcial:

        avisos.append(
            "O valor mínimo representa somente "
            "os custos conhecidos. Existem "
            "categorias ainda não calculadas."
        )

    elif total_maximo is None:

        avisos.append(
            "Um ou mais serviços possuem apenas "
            "preço inicial. Não foi possível "
            "determinar um limite máximo."
        )

    if dados.valor_passagens is None:

        avisos.append(
            "As passagens até o destino não "
            "estão incluídas na estimativa."
        )

    if not dados.passeios_selecionados:

        avisos.append(
            "Nenhum passeio foi selecionado."
        )

    # REMOVER AVISOS REPETIDOS

    avisos = list(dict.fromkeys(avisos))

    # PREPARAR RESULTADO

    resultado = {

        **dados.model_dump(),

        "destino": destino["nome"],

        "cidade_base": cidade_base,

        "custos_categorias": custos,

        "total_minimo": total_minimo,

        "total_maximo": total_maximo,

        "total_referencia": total_referencia,

        "estimativa_parcial": estimativa_parcial,

        "categorias_pendentes": categorias_pendentes,

        "moeda": "BRL",

        "data_referencia_precos": (
            destino["data_referencia"]
        ),

        "fontes_referencia": (
            destino["fontes_referencia"]
        ),

        "precos_utilizados": serializar_dados(
            destino
        ),

        "avisos": avisos,

        "quantidade_viajantes": quantidade_viajantes,

        "estimativa_por_pessoa": estimativa_por_pessoa,

        "estimativa_por_dia": estimativa_por_dia

    }

    return EstimativaViagemResponse.model_validate(
        resultado
    )


# =====================================================
# PREPARAR ESTIMATIVA PARA SALVAR NO BANCO
# =====================================================

def preparar_estimativa_banco(resultado):

    if not isinstance(
        resultado,
        EstimativaViagemResponse
    ):

        resultado = (
            EstimativaViagemResponse.model_validate(
                resultado
            )
        )

    dados = resultado.model_dump()

    # CAMPOS CALCULADOS QUE NÃO POSSUEM
    # COLUNAS NA TABELA ESTIMATIVAS_VIAGEM

    campos_extras = (

        "quantidade_viajantes",

        "estimativa_por_pessoa",

        "estimativa_por_dia"

    )

    for campo in campos_extras:

        dados.pop(campo, None)

    # CONVERTER DECIMAIS DOS CAMPOS JSON

    campos_json = (

        "idades_criancas",

        "passeios_selecionados",

        "transfers_selecionados",

        "valores_personalizados",

        "custos_categorias",

        "categorias_pendentes",

        "fontes_referencia",

        "precos_utilizados",

        "avisos"

    )

    for campo in campos_json:

        dados[campo] = serializar_dados(
            dados[campo]
        )

    return dados


# =====================================================
# FIM DA CALCULADORA
# =====================================================
