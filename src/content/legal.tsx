import Link from 'next/link'
import type { ReactNode } from 'react'
import { site } from './site'

/**
 * Textos legales. Portados de src/data/legalTexts.js del prototipo, sin HTML
 * en strings (el prototipo usaba dangerouslySetInnerHTML).
 *
 * Términos y Condiciones: versión 2.0 del 12/12/2026, tal cual la pasó el
 * dueño del producto. Privacidad, Pagos y Propiedad Intelectual siguen en la
 * versión del 22/09/2026. Los datos del responsable están en src/content/site.ts.
 */

const {
  companyName,
  cuit,
  taxStatus,
  tradeNames,
  jurisdiction,
  supportHours,
  termsVersion,
  termsUpdated,
} = site.legal

export interface LegalDoc {
  slug: string
  title: string
  summary: string
  icon: string
  updated: string
  body: ReactNode
}

const help = site.emails.help
const HelpMail = () => <a href={`mailto:${help}`}>{help}</a>

function Ext({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {href}
    </a>
  )
}

const terms: LegalDoc = {
  slug: 'terminos',
  title: 'Términos y Condiciones',
  summary: 'Las reglas del juego. Leé nuestro contrato de servicio.',
  icon: 'pergamino',
  updated: termsUpdated,
  body: (
    <>
      <p>
        Estos Términos y Condiciones rigen la compra y el uso de Ribbly, un regalo digital
        personalizado que se contrata y se entrega íntegramente por medios electrónicos en
        ribbly.com.ar. <strong>Versión {termsVersion}</strong>, vigente desde el 12 de diciembre de
        2026; reemplaza la versión del 22 de septiembre de 2026.
      </p>

      <aside aria-labelledby="terminos-resumen">
        <h3 id="terminos-resumen">Resumen en lenguaje claro</h3>
        <p>
          Este resumen es orientativo y no reemplaza el texto completo: ante cualquier diferencia
          prevalece el texto completo y, en todo caso, la interpretación más favorable al
          consumidor.
        </p>
        <ul>
          <li>
            <strong>Qué comprás.</strong> Una experiencia digital personalizada (una «Ribbly») que
            armás vos y que se abre desde un link único en el celular. No es un producto físico y no
            se envía nada por correo.
          </li>
          <li>
            <strong>Cuánto cuesta.</strong> Un pago único en pesos argentinos, por el precio que
            figure en el checkout al momento de comprar. No hay suscripción ni cargos posteriores.
          </li>
          <li>
            <strong>Cómo se entrega.</strong> Apenas se acredita el pago entrás al editor y te llega
            un mail con tu link personal.
          </li>
          <li>
            <strong>Editás hasta que la bloqueás.</strong> Podés cambiar fotos, textos y canción
            todas las veces que quieras. Cuando tocás «Finalizar y regalar», el contenido queda
            definitivo y no se puede modificar.
          </li>
          <li>
            <strong>Cuánto dura.</strong> El regalo queda online 30 días corridos desde que lo
            bloqueás. Si nunca lo bloqueás, el acceso al editor caduca a los 30 días corridos de la
            compra. Después el contenido se elimina.
          </li>
          <li>
            <strong>Arrepentimiento.</strong> Tenés 10 días corridos para arrepentirte. Si todavía
            no entraste al editor, te devolvemos el 100%. Si ya empezaste a usarlo o bloqueaste tu
            Ribbly, el servicio se considera personalizado y ejecutado, y la ley no obliga a
            reintegrarlo.
          </li>
          <li>
            <strong>Tu contenido es tuyo y tu responsabilidad.</strong> Solo lo usamos para mostrar
            tu regalo. Vos garantizás que podés usar esas fotos y textos.
          </li>
          <li>
            <strong>Los pagos los procesa Mercado Pago.</strong> No recibimos ni guardamos datos de
            tu tarjeta.
          </li>
          <li>
            <strong>Si algo sale mal.</strong> Escribinos a <HelpMail />. También podés reclamar
            ante Defensa del Consumidor del lugar donde vivís.
          </li>
        </ul>
      </aside>

      <h3>1. Identificación del proveedor</h3>
      <p>
        El servicio es prestado por <strong>{companyName}</strong>, persona humana inscripta en el
        Régimen Simplificado para Pequeños Contribuyentes (Monotributo), que opera bajo los nombres
        comerciales «Ribbly» y «Boxie» (en adelante, el «Titular», «Ribbly» o «nosotros»).
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Dato</th>
            <th scope="col">Detalle</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Titular del servicio</th>
            <td>{companyName}</td>
          </tr>
          <tr>
            <th scope="row">CUIT</th>
            <td>{cuit}</td>
          </tr>
          <tr>
            <th scope="row">Condición fiscal</th>
            <td>{taxStatus}</td>
          </tr>
          <tr>
            <th scope="row">Nombres comerciales</th>
            <td>{tradeNames}</td>
          </tr>
          <tr>
            <th scope="row">Jurisdicción del domicilio</th>
            <td>{jurisdiction}</td>
          </tr>
          <tr>
            <th scope="row">Domicilio electrónico constituido</th>
            <td>
              <HelpMail />
            </td>
          </tr>
          <tr>
            <th scope="row">Sitio web</th>
            <td>https://www.ribbly.com.ar</td>
          </tr>
          <tr>
            <th scope="row">Canales de atención</th>
            <td>
              Chat del Sitio, WhatsApp y <HelpMail />
            </td>
          </tr>
          <tr>
            <th scope="row">Idioma del contrato</th>
            <td>Español</td>
          </tr>
        </tbody>
      </table>
      <p>
        El domicilio fiscal completo del Titular consta en la factura electrónica que se emite por
        cada operación y en el Formulario 960/D – Data Fiscal de ARCA publicado en el Sitio, y se
        informa a los consumidores que lo soliciten y a las autoridades de aplicación que lo
        requieran.
      </p>
      <p>
        Toda notificación, reclamo o comunicación dirigida al Titular se considera válidamente
        efectuada en el domicilio electrónico constituido indicado arriba. Las comunicaciones del
        Titular al Usuario se dirigen al correo electrónico que el Usuario informó al comprar.
      </p>
      <p>
        La información exigida por la Resolución 104/2005 de la Secretaría de Coordinación Técnica
        (que incorporó la Resolución Mercosur 21/04) se encuentra en este documento del siguiente
        modo: características, disponibilidad y restricciones del servicio en las cláusulas 4 y 10;
        forma y plazo de entrega en las cláusulas 5 y 9; procedimiento de cancelación, devolución y
        reembolso en las cláusulas 11 y 12; garantía en la cláusula 12; copia electrónica del
        contrato en la cláusula 3; nivel de seguridad y tratamiento de datos personales en las
        cláusulas 16 y 18; medios de resolución de conflictos, datos de la autoridad de aplicación y
        acceso al texto de la Ley 24.240 en la cláusula 19.
      </p>

      <h3>2. Definiciones</h3>
      <p>
        En estos Términos y Condiciones (los «Términos»), los siguientes términos tienen el
        significado que se indica.
      </p>
      <ul>
        <li>
          <strong>Sitio:</strong> el sitio web ribbly.com.ar, sus subdominios y cualquier otra
          dirección que el Titular destine a la prestación del servicio.
        </li>
        <li>
          <strong>Servicio:</strong> la creación, el alojamiento y la puesta a disposición de una
          Ribbly, junto con el acceso al Editor y el soporte asociado.
        </li>
        <li>
          <strong>Ribbly:</strong> la experiencia digital personalizada compuesta por un conjunto de
          pantallas o módulos interactivos, accesible desde un Link Único.
        </li>
        <li>
          <strong>Usuario o Comprador:</strong> la persona humana mayor de 18 años que contrata el
          Servicio.
        </li>
        <li>
          <strong>Destinatario:</strong> la persona a quien el Usuario regala la Ribbly enviándole
          el Link Único. El Destinatario no es parte de este contrato.
        </li>
        <li>
          <strong>Editor:</strong> la herramienta del Sitio que permite al Usuario cargar y
          modificar el contenido de su Ribbly.
        </li>
        <li>
          <strong>Contenido del Usuario:</strong> las fotos, textos, nombres, fechas, anécdotas,
          dedicatorias, enlaces a canciones y cualquier otro material que el Usuario incorpora a su
          Ribbly.
        </li>
        <li>
          <strong>Link Único:</strong> la dirección web irrepetible e impredecible desde la que se
          abre una Ribbly.
        </li>
        <li>
          <strong>Bloqueo:</strong> la acción voluntaria del Usuario de presionar «Finalizar y
          regalar», que fija el contenido de forma definitiva e inicia el plazo de Vigencia.
        </li>
        <li>
          <strong>Plan:</strong> el conjunto de características y límites incluidos en el precio,
          según se exhiba en el Sitio al momento de la compra.
        </li>
        <li>
          <strong>Temática:</strong> el diseño y el repertorio de módulos asociados a una ocasión
          (por ejemplo, Pareja o Cumpleaños).
        </li>
        <li>
          <strong>Vigencia:</strong> el plazo durante el cual la Ribbly permanece accesible en
          línea, conforme la cláusula 10.
        </li>
        <li>
          <strong>Vale o cupón de la cuponera:</strong> la promesa personal que el Usuario redacta
          dentro de su Ribbly para que el Destinatario le «canjee», conforme la cláusula 14.
        </li>
      </ul>

      <h3>3. Aceptación, capacidad legal y ámbito de aplicación</h3>
      <p>
        <strong>3.1. Aceptación.</strong> Al tildar la casilla de aceptación en el checkout, al
        pagar o al usar el Editor, el Usuario declara haber leído y aceptado estos Términos, la{' '}
        <Link href="/legales/privacidad">Política de Privacidad</Link>, la{' '}
        <Link href="/legales/pagos">Política de Pagos y Reembolsos</Link> y la{' '}
        <Link href="/legales/propiedad-intelectual">Política de Propiedad Intelectual</Link>{' '}
        publicadas en el Sitio. Si no estás de acuerdo con alguna parte, no uses el Servicio.
      </p>
      <p>
        <strong>3.2. Naturaleza del contrato.</strong> Este es un contrato de consumo celebrado a
        distancia y por medios electrónicos, regido por la Ley 24.240 de Defensa del Consumidor, los
        artículos 1092 a 1122 del Código Civil y Comercial de la Nación (CCCN) y las normas
        complementarias aplicables.
      </p>
      <p>
        <strong>3.3. Capacidad.</strong> El Servicio está destinado exclusivamente a personas
        mayores de 18 años con capacidad para contratar. Al comprar, el Usuario declara cumplir ese
        requisito. Si detectamos que una compra fue realizada por una persona menor de 18 años,
        podemos cancelarla y reintegrar el importe, y dar de baja el contenido asociado.
      </p>
      <p>
        <strong>3.4. Uso por cuenta de un tercero o de una empresa.</strong> Quien contrate en
        nombre de otra persona o de una persona jurídica declara contar con facultades suficientes
        para hacerlo. Las contrataciones con destino comercial, publicitario o de reventa (por
        ejemplo, el programa «Ribbly para marcas») no constituyen relaciones de consumo y se rigen
        por el acuerdo específico que se suscriba, conforme la cláusula 15.5.
      </p>
      <p>
        <strong>3.5. Copia electrónica del contrato.</strong> Estos Términos están disponibles en el
        Sitio de forma permanente, pueden descargarse e imprimirse, y su versión vigente al momento
        de cada compra se conserva y se envía o se enlaza junto con la confirmación de la operación.
        El Usuario puede solicitar una copia a <HelpMail />.
      </p>
      <p>
        <strong>3.6. Orden de prelación.</strong> En caso de contradicción entre estos Términos y la
        información exhibida en el Sitio al momento de la compra (precio, Plan, cantidad de fotos o
        plazos), prevalece la información exhibida en el checkout para esa operación y, en todo
        caso, la interpretación más favorable al consumidor (artículos 3 de la Ley 24.240 y 1094 y
        1095 del CCCN).
      </p>

      <h3>4. Descripción del servicio</h3>
      <p>
        <strong>4.1. Qué es.</strong> Ribbly es una plataforma que permite armar un regalo digital
        personalizado. El Usuario elige una Temática, carga su Contenido y obtiene una experiencia
        interactiva alojada en un Link Único que puede compartir con el Destinatario. El Servicio es
        íntegramente digital: no hay soporte físico, envío postal ni entrega material de ningún
        tipo.
      </p>
      <p>
        <strong>4.2. Qué incluye.</strong> El alcance de cada Plan es el que se exhibe en el Sitio
        al momento de la compra. A la fecha de estos Términos, el Plan Esencial incluye hasta 20
        pantallas (de las cuales hasta 13 son personalizables), hasta 4 módulos de juego, la carga
        de hasta 5 fotos, la selección de una canción mediante enlace, un Link Único para compartir
        y 30 días corridos de Vigencia.
      </p>
      <p>
        <strong>4.3. Qué no incluye.</strong> Salvo que se indique expresamente lo contrario en el
        Sitio, el Servicio no incluye: la descarga de la Ribbly como archivo o su exportación a otro
        formato; la impresión o entrega de materiales físicos; el alojamiento en un dominio propio
        del Usuario; la edición del contenido por parte de nuestro equipo; la corrección de textos o
        el retoque de fotos; copias de respaldo a disposición del Usuario una vez vencida la
        Vigencia; ni el envío del regalo al Destinatario en nombre del Usuario.
      </p>
      <p>
        <strong>4.4. Prueba gratuita.</strong> El Sitio ofrece una demostración y un editor de
        prueba sin costo y sin necesidad de comprar. El contenido cargado en la demostración puede
        no conservarse, no genera una Ribbly y no da lugar a derechos sobre el Servicio.
      </p>
      <p>
        <strong>4.5. Requisitos técnicos.</strong> Para usar el Servicio hacen falta un dispositivo
        con un navegador actualizado, conexión a internet y una casilla de correo electrónico válida
        y accesible. Algunos módulos dependen de plataformas de terceros (por ejemplo, la
        reproducción de música). No garantizamos el funcionamiento en navegadores discontinuados,
        dispositivos sin capacidad suficiente, redes con restricciones corporativas, o con
        extensiones, bloqueadores de contenido o configuraciones que impidan la carga de los
        módulos.
      </p>
      <p>
        <strong>4.6. Evolución del producto.</strong> Las Temáticas, los módulos y las
        características pueden incorporarse, modificarse o discontinuarse. Los cambios no alteran el
        contenido ni el funcionamiento sustancial de una Ribbly ya bloqueada durante su Vigencia.
      </p>

      <h3>5. Proceso de compra y perfeccionamiento del contrato</h3>
      <p>
        <strong>5.1. Pasos.</strong> La contratación se realiza en el Sitio siguiendo estos pasos:
      </p>
      <ol>
        <li>Elegís la Temática y el Plan.</li>
        <li>
          Completás tus datos de contacto: nombre completo, correo electrónico y, opcionalmente,
          WhatsApp.
        </li>
        <li>Revisás el resumen del pedido y, si corresponde, aplicás un cupón.</li>
        <li>Aceptás estos Términos y la Política de Privacidad.</li>
        <li>Pagás a través de Mercado Pago.</li>
        <li>
          Acreditado el pago, accedés al Editor y recibís por correo electrónico tu link personal de
          edición.
        </li>
      </ol>
      <p>
        <strong>5.2. Corrección de errores antes de confirmar.</strong> Antes de confirmar la
        operación podés revisar y corregir los datos ingresados. El silencio del Usuario nunca se
        interpreta como aceptación: la contratación requiere un acto expreso de confirmación.
      </p>
      <p>
        <strong>5.3. Perfeccionamiento.</strong> El contrato queda perfeccionado cuando el pago se
        acredita y el Titular confirma la operación por vía electrónica, conforme el artículo 1108
        del CCCN. La oferta publicada en el Sitio obliga al Titular mientras permanezca disponible y
        dentro de los límites y plazos que indique.
      </p>
      <p>
        <strong>5.4. Datos de contacto correctos.</strong> El Usuario es responsable de informar un
        correo electrónico válido y de mantenerlo accesible. Un correo mal escrito o una casilla
        llena o inexistente pueden impedir la entrega del acceso. Si eso ocurre, escribinos a{' '}
        <HelpMail /> y reenviamos el acceso sin cargo, previa verificación razonable de la
        operación.
      </p>
      <p>
        <strong>5.5. Si no te llega el mail.</strong> Revisá las carpetas de correo no deseado y
        promociones, y verificá el filtro de tu proveedor. El acceso también puede recuperarse desde
        la sección «<Link href="/mi-ribbly">Entrar a mi Ribbly</Link>» del Centro de Ayuda.
      </p>
      <p>
        <strong>5.6. Derecho a no ejecutar la operación.</strong> El Titular puede no ejecutar o
        cancelar una operación, reintegrando íntegramente el importe abonado, cuando: existan
        indicios razonables de fraude, suplantación de identidad o uso no autorizado de un medio de
        pago; el pago no se acredite; se haya exhibido por error informático un precio
        manifiestamente erróneo; o el pedido infrinja estos Términos. En el caso del precio erróneo
        te lo informaremos antes de ejecutar, y podés optar entre confirmar al precio correcto o
        recibir el reintegro total.
      </p>

      <h3>6. Precios, impuestos, cupones y facturación</h3>
      <p>
        <strong>6.1. Precio final en pesos.</strong> Los precios se exhiben en pesos argentinos, son
        finales e incluyen los impuestos que correspondan. Se trata de un pago único por Ribbly: no
        hay suscripción, renovación automática, costo de envío ni cargos adicionales ocultos.
      </p>
      <p>
        <strong>6.2. Precio aplicable.</strong> El precio aplicable es el exhibido en el checkout al
        momento de confirmar la operación. Las modificaciones de precio rigen hacia el futuro y no
        afectan compras ya realizadas.
      </p>
      <p>
        <strong>6.3. Valores de referencia en otras monedas.</strong> Si el Sitio exhibe el precio
        en dólares estadounidenses o en otra moneda, ese valor es meramente informativo y
        orientativo. El cobro se procesa siempre en pesos argentinos, conforme la cláusula 8.
      </p>
      <p>
        <strong>6.4. Cupones y promociones.</strong> Los códigos de descuento son beneficios
        promocionales sujetos a las condiciones que se informen al publicarlos. Salvo indicación
        expresa en contrario: se aplican a una sola compra y a una sola persona; no son acumulables
        entre sí ni con otras promociones; no tienen valor en efectivo ni son canjeables,
        transferibles o reembolsables; no se aplican retroactivamente a compras ya realizadas; y
        pueden modificarse o discontinuarse en cualquier momento sin afectar los ya utilizados. El
        uso indebido, automatizado o fraudulento de un cupón habilita su anulación y la cancelación
        de la operación.
      </p>
      <p>
        <strong>6.5. Facturación.</strong> Por cada compra se emite una factura electrónica tipo «C»
        a consumidor final, que se envía al correo electrónico informado por el Usuario. Por la
        condición de Monotributo del Titular, la factura no discrimina IVA. Si necesitás la factura
        a nombre de otra persona o con datos distintos, pedilo a <HelpMail /> antes de la compra o
        dentro de las 72 horas siguientes; pasado ese plazo, la rectificación depende de las
        posibilidades que admita la normativa fiscal.
      </p>
      <p>
        <strong>6.6. Datos de facturación.</strong> El Usuario es responsable de la exactitud de los
        datos que informa para la facturación.
      </p>

      <h3>7. Medios de pago, Mercado Pago y contracargos</h3>
      <p>
        <strong>7.1. Procesador de pagos.</strong> Los pagos se procesan íntegramente a través de
        Mercado Pago, que actúa como proveedor independiente de servicios de pago. Se aceptan los
        medios que Mercado Pago habilite en cada momento: tarjeta de crédito, tarjeta de débito y
        dinero disponible en cuenta, entre otros.
      </p>
      <p>
        <strong>7.2. Datos de tarjeta.</strong> Ribbly no solicita, no recibe, no procesa y no
        almacena números de tarjeta, códigos de seguridad ni credenciales bancarias. Esos datos se
        ingresan y se tratan dentro del entorno de Mercado Pago, sujeto a sus propios términos y
        condiciones y a su política de privacidad, que recomendamos leer.
      </p>
      <p>
        <strong>7.3. Cuotas y costo financiero.</strong> Si el medio de pago elegido admite cuotas,
        los intereses, el costo financiero total y las condiciones de financiación los determinan y
        los informan el emisor de la tarjeta y Mercado Pago. Ese costo es ajeno al precio del
        Servicio, no lo percibe el Titular y no es reembolsable por el Titular.
      </p>
      <p>
        <strong>7.4. Pagos pendientes o rechazados.</strong> El acceso al Editor se libera recién
        cuando el pago se acredita. Si el pago queda pendiente de acreditación, el pedido se reserva
        hasta que Mercado Pago informe el resultado; si se rechaza, no hay contrato y los motivos
        del rechazo los informa el emisor o Mercado Pago, no Ribbly.
      </p>
      <p>
        <strong>7.5. Autorización del medio de pago.</strong> Quien paga declara ser el titular del
        medio de pago utilizado o estar debidamente autorizado a usarlo.
      </p>
      <p>
        <strong>7.6. Contracargos y desconocimientos de consumo.</strong> Si se inicia un
        contracargo, un desconocimiento de consumo o una disputa sobre una operación, el Titular
        puede suspender preventivamente el acceso al Editor y la publicación de la Ribbly hasta que
        la disputa se resuelva, y aportará a Mercado Pago, al emisor o a la autoridad competente los
        registros de la operación (fecha y hora, dirección IP, correo electrónico, actividad de
        edición y bloqueo). Si el contracargo prospera habiéndose prestado el Servicio, el Titular
        podrá dar de baja definitivamente la Ribbly y reclamar el importe correspondiente por las
        vías que correspondan. Esta cláusula no limita el derecho del Usuario a desconocer una
        operación que no realizó.
      </p>
      <p>
        <strong>7.7. Prevención de fraude.</strong> Podemos aplicar controles automatizados y
        manuales de prevención de fraude sobre las operaciones. Si una operación se cancela por esta
        causa, el importe se reintegra íntegramente.
      </p>

      <h3>8. Compras desde el exterior y con tarjetas extranjeras</h3>
      <p>
        <strong>8.1. Desde dónde se presta el Servicio.</strong> Ribbly se comercializa desde la
        República Argentina. Se puede comprar desde el exterior y la Ribbly puede abrirse desde
        cualquier país con conexión a internet.
      </p>
      <p>
        <strong>8.2. Moneda de cobro.</strong> El cobro se procesa siempre en pesos argentinos a
        través de Mercado Pago, incluso cuando se utiliza una tarjeta emitida en el exterior.
        Cualquier importe exhibido en otra moneda es un valor de referencia y no un precio de cobro.
      </p>
      <p>
        <strong>8.3. Conversión, comisiones e impuestos.</strong> El tipo de cambio aplicado, las
        comisiones por operación internacional o por conversión de moneda, los recargos del emisor y
        los impuestos, percepciones o retenciones que pudieran corresponder son determinados y
        aplicados por el emisor de la tarjeta, por la red de pagos o por la autoridad fiscal del
        país de residencia del Usuario. No forman parte del precio del Servicio, no los percibe el
        Titular y no son reembolsables por el Titular. Por eso, el importe que el Usuario vea
        finalmente en su resumen puede diferir del valor de referencia exhibido en el Sitio.
      </p>
      <p>
        <strong>8.4. Rechazos del emisor.</strong> Algunos emisores del exterior pueden rechazar
        operaciones en pesos argentinos, exigir la habilitación previa de compras internacionales o
        aplicar límites. Un rechazo de ese tipo no constituye una falla del Servicio.
      </p>
      <p>
        <strong>8.5. Tributos en el exterior.</strong> El Titular factura conforme la normativa
        argentina y no actúa como agente de retención o percepción de tributos de otras
        jurisdicciones. Cualquier obligación fiscal que el Usuario tenga en su país de residencia es
        a su exclusivo cargo.
      </p>
      <p>
        <strong>8.6. Ley aplicable para Usuarios del exterior.</strong> Este contrato se rige por la
        ley argentina, sin perjuicio de las normas imperativas de protección del consumidor vigentes
        en el país de residencia habitual del Usuario que resulten aplicables conforme el artículo
        2655 del CCCN.
      </p>
      <p>
        <strong>8.7. Restricciones.</strong> El Servicio no se ofrece a personas o jurisdicciones
        alcanzadas por sanciones internacionales aplicables ni en países donde su prestación sea
        ilegal.
      </p>

      <h3>9. Edición, bloqueo y entrega del regalo</h3>
      <p>
        <strong>9.1. Producto personalizado.</strong> La Ribbly se confecciona conforme las
        especificaciones que suministra el propio Usuario y es, por definición, un producto
        claramente personalizado. Esta característica es esencial del Servicio y determina el
        régimen de la cláusula 11.
      </p>
      <p>
        <strong>9.2. Comienzo de la ejecución.</strong> El acceso al Editor habilitado tras la
        acreditación del pago constituye el comienzo de la ejecución de la prestación, que el
        Usuario solicita y consiente expresamente al comprar para poder recibir el acceso de forma
        inmediata.
      </p>
      <p>
        <strong>9.3. Edición.</strong> El Usuario puede cargar y modificar su Contenido todas las
        veces que quiera hasta el Bloqueo, con vista previa en vivo y desde cualquier dispositivo
        que tenga su link de edición. Recomendamos guardar los cambios y verificar la vista previa
        antes de bloquear.
      </p>
      <p>
        <strong>9.4. Bloqueo.</strong> El Bloqueo es una acción voluntaria del Usuario, que el Sitio
        advierte y requiere confirmar. El Bloqueo es irreversible: a partir de ese momento el
        Contenido queda definitivo, no admite modificaciones, y el Servicio se considera
        íntegramente prestado y entregado.
      </p>
      <p>
        <strong>9.5. Entrega al Destinatario.</strong> La entrega del regalo la realiza el propio
        Usuario, enviándole el Link Único al Destinatario por el canal que elija (WhatsApp, correo
        electrónico, mensajería o cualquier otro). El Titular no envía el regalo al Destinatario en
        nombre del Usuario, salvo que el Sitio ofrezca expresamente esa función y el Usuario la
        utilice.
      </p>
      <p>
        <strong>9.6. Errores de contenido.</strong> Los errores de ortografía, los nombres mal
        escritos, las fechas equivocadas, las fotos incorrectas o la elección de una canción
        distinta a la deseada son responsabilidad del Usuario, no constituyen una falla del Servicio
        y no dan derecho a reembolso. Si el error es atribuible a un fallo de la plataforma, lo
        corregimos sin cargo conforme la cláusula 12.
      </p>
      <p>
        <strong>9.7. Cortesía.</strong> Fuera de toda obligación legal o contractual, podés
        escribirnos a <HelpMail /> si necesitás una corrección después del Bloqueo: evaluamos cada
        caso y, cuando sea técnicamente posible, intentamos ayudarte. Esa colaboración es
        discrecional y no genera derecho ni precedente.
      </p>

      <h3>10. Vigencia, conservación y eliminación del contenido</h3>
      <p>
        <strong>10.1. Plazo de Vigencia.</strong> Cada Ribbly permanece accesible en línea durante
        30 (treinta) días corridos contados desde el Bloqueo. Durante ese plazo el Destinatario
        puede abrirla todas las veces que quiera, desde cualquier dispositivo con el Link Único.
      </p>
      <p>
        <strong>10.2. Ribbly no bloqueada.</strong> Si el Usuario nunca bloquea su Ribbly, el acceso
        al Editor caduca a los 30 (treinta) días corridos contados desde la compra. Vencido ese
        plazo, el contenido cargado puede eliminarse y el Servicio se considera cumplido por haberse
        puesto a disposición durante todo ese período.
      </p>
      <p>
        <strong>10.3. Eliminación.</strong> Vencida la Vigencia, la Ribbly deja de estar accesible y
        el Titular puede eliminar definitivamente el Contenido del Usuario de sus servidores,
        incluidas las fotos, por razones de privacidad y de administración de almacenamiento. El
        Titular no asume obligación de conservar el Contenido ni de entregar copias después de ese
        momento. El Link Único puede dejar de funcionar o mostrar un aviso de vencimiento.
      </p>
      <p>
        <strong>10.4. Copias de respaldo del Usuario.</strong> Ribbly no es un servicio de
        almacenamiento, archivo o respaldo. El Usuario debe conservar sus propias copias de las
        fotos y los textos que carga. La pérdida de acceso al Contenido por vencimiento de la
        Vigencia no constituye incumplimiento ni genera derecho a reembolso.
      </p>
      <p>
        <strong>10.5. Prórroga o renovación.</strong> No existe renovación automática ni
        suscripción. Si en el futuro se ofrece la posibilidad de extender la Vigencia, se informarán
        su precio y condiciones antes de contratarla.
      </p>
      <p>
        <strong>10.6. Eliminación anticipada a pedido del Usuario.</strong> El Usuario puede
        solicitar la eliminación anticipada de su Ribbly y de su Contenido escribiendo a{' '}
        <HelpMail />, previa verificación razonable de identidad. La eliminación implica que el
        Destinatario pierde el acceso al regalo y, por tratarse de una decisión del Usuario sobre un
        Servicio ya prestado, no genera derecho a reembolso.
      </p>

      <h3>11. Derecho de arrepentimiento</h3>
      <p>
        <strong>11.1. El derecho.</strong> En las compras a distancia, el consumidor tiene derecho
        irrenunciable a revocar la aceptación dentro de los 10 (diez) días corridos contados desde
        la celebración del contrato, sin expresar causa y sin costo alguno (artículo 34 de la Ley
        24.240 y artículos 1110 a 1115 del CCCN).
      </p>
      <p>
        <strong>11.2. Cómo ejercerlo.</strong> El Sitio publica en su página de inicio, a simple
        vista y en lugar destacado, un enlace denominado <strong>BOTÓN DE ARREPENTIMIENTO</strong>,
        conforme el artículo 1 de la Disposición 954/2025 de la Subsecretaría de Defensa del
        Consumidor y Lealtad Comercial. Para usarlo no se requiere registración previa ni ningún
        trámite adicional. También podés ejercer el derecho escribiendo a <HelpMail /> o por el chat
        del Sitio.
      </p>
      <p>
        <strong>11.3. Código de identificación.</strong> Dentro de las 24 horas de recibida la
        solicitud, el Titular entrega al consumidor, por el mismo medio por el que la recibió, un
        código de identificación del trámite y adopta las medidas necesarias para hacer efectiva la
        revocación (artículo 5 de la Disposición 954/2025).
      </p>
      <p>
        <strong>11.4. Verificación de identidad.</strong> El Titular puede aplicar mecanismos
        razonables de verificación de identidad y de los datos de la operación, con la única
        finalidad de prevenir fraudes y solicitudes de terceros ajenos al contrato, sin que ello
        constituya una traba al ejercicio del derecho (Disposición 3/2026 de la Dirección Nacional
        de Defensa del Consumidor y Arbitraje del Consumo).
      </p>
      <p>
        <strong>11.5. Consentimiento expreso para iniciar la prestación.</strong> El valor del
        Servicio es el acceso inmediato. Por eso, al aceptar estos Términos y acceder al Editor, el
        Usuario solicita y consiente expresamente que la prestación comience de inmediato, antes de
        que venza el plazo de 10 días, y reconoce que una vez iniciada la ejecución el Servicio
        queda alcanzado por las excepciones legales de la cláusula 11.6.
      </p>
      <p>
        <strong>11.6. Excepciones legales.</strong> Conforme el artículo 1116 del CCCN y el artículo
        3 de la Disposición 954/2025, el derecho de revocación no resulta aplicable a:
      </p>
      <ul>
        <li>
          productos confeccionados conforme a las especificaciones suministradas por el consumidor o
          claramente personalizados (artículo 1116, inciso a, del CCCN);
        </li>
        <li>
          el suministro de ficheros informáticos por vía electrónica, susceptibles de ser
          reproducidos de forma inmediata para su uso (artículo 1116, inciso b, del CCCN);
        </li>
        <li>
          los casos en que el consumidor efectivamente utilizó o consumió el producto o servicio
          (artículo 3, inciso b, de la Disposición 954/2025).
        </li>
      </ul>
      <p>
        En consecuencia:{' '}
        <strong>
          si ya accediste al Editor o bloqueaste tu Ribbly, el Servicio se considera personalizado y
          ejecutado, y no corresponde el reintegro.
        </strong>
      </p>
      <p>
        <strong>11.7. Cuándo sí corresponde el reintegro total.</strong> Si dentro de los 10 días
        corridos ejercés el arrepentimiento y todavía no accediste al Editor de la Ribbly comprada
        (el uso del editor de prueba gratuito no cuenta como acceso), el Titular reintegra el 100%
        del importe abonado, sin cargo ni penalidad, por el mismo medio de pago utilizado. El tiempo
        de acreditación efectiva depende de Mercado Pago y del emisor de la tarjeta, y puede demorar
        algunos días hábiles una vez ordenada la devolución.
      </p>
      <p>
        <strong>11.8. Sin costo para el consumidor.</strong> El ejercicio del derecho de
        arrepentimiento no genera costo alguno para el Usuario. Por tratarse de un servicio digital,
        no hay gastos de devolución ni de restitución de bienes.
      </p>
      <p>
        <strong>11.9. Botón de Baja de Servicio.</strong> Ribbly no comercializa suscripciones ni
        servicios de prestación continua: cada compra es un pago único que no se renueva. De todos
        modos, el Sitio pone a disposición un enlace denominado{' '}
        <strong>BOTÓN DE BAJA DE SERVICIO</strong>, conforme el artículo 4 de la Disposición
        954/2025, para cualquier solicitud de rescisión que el Usuario quiera formular.
      </p>
      <p>
        <strong>11.10. Reintegros por cortesía.</strong> Aun cuando no corresponda legalmente, el
        Titular puede analizar y otorgar reintegros por excepción atendiendo a las circunstancias
        del caso. Esa decisión es discrecional, no genera derecho adquirido ni precedente, y no
        implica reconocimiento de incumplimiento alguno.
      </p>

      <h3>12. Reembolsos, fallas técnicas y garantía del servicio</h3>
      <p>
        <strong>12.1. Garantía de funcionamiento.</strong> El Titular garantiza que, durante la
        Vigencia, la Ribbly funcionará sustancialmente conforme a lo descripto en el Sitio al
        momento de la compra.
      </p>
      <p>
        <strong>12.2. Supuestos de reintegro.</strong> Además del arrepentimiento procedente
        (cláusula 11.7), corresponde reintegro cuando:
      </p>
      <ul>
        <li>
          una falla técnica imputable al Titular impida usar el Servicio y no se resuelva dentro de
          las 48 horas corridas de haber sido reclamada;
        </li>
        <li>se registre un cobro duplicado o un cobro por un importe distinto al informado;</li>
        <li>
          el Titular no pueda prestar el Servicio contratado por causas que le sean atribuibles.
        </li>
      </ul>
      <p>
        <strong>12.3. Opciones del consumidor.</strong> Frente a un incumplimiento, y conforme el
        artículo 10 bis de la Ley 24.240, el Usuario puede optar por exigir el cumplimiento forzado
        de la obligación si fuera posible, aceptar un servicio equivalente (por ejemplo, una nueva
        Ribbly o la extensión del plazo de Vigencia) o rescindir el contrato con derecho a la
        restitución de lo pagado, sin perjuicio de los daños que correspondan.
      </p>
      <p>
        <strong>12.4. Plazos.</strong> Acusamos recibo de todo reclamo y respondemos dentro de los 5
        días hábiles. El reintegro se ordena por el mismo medio de pago utilizado; el tiempo de
        acreditación depende de Mercado Pago y del emisor.
      </p>
      <p>
        <strong>12.5. Interrupciones.</strong> Las interrupciones breves por mantenimiento o por
        causas técnicas no configuran incumplimiento. Si una interrupción relevante afecta el
        período de Vigencia de una Ribbly ya bloqueada, el plazo se extiende por un lapso
        equivalente al tiempo de indisponibilidad.
      </p>
      <p>
        <strong>12.6. Supuestos que no dan lugar a reintegro.</strong> No corresponde reintegro,
        entre otros casos, cuando: el Contenido cargado por el Usuario contiene errores; el Link
        Único se envió a la persona equivocada; el Destinatario decide no abrir el regalo o no
        reacciona como el Usuario esperaba; venció la Vigencia; la Ribbly fue dada de baja por
        infringir la cláusula 13; la dificultad proviene del dispositivo, el navegador, la
        configuración o la conexión del Usuario o del Destinatario; o la causa es una
        indisponibilidad de plataformas de terceros ajena al Titular.
      </p>

      <h3>13. Contenido del Usuario</h3>
      <p>
        <strong>13.1. Titularidad.</strong> El Contenido del Usuario sigue siendo del Usuario. El
        Titular no adquiere su propiedad.
      </p>
      <p>
        <strong>13.2. Licencia.</strong> El Usuario otorga al Titular una licencia gratuita, no
        exclusiva, mundial, limitada y revocable, por el plazo de la Vigencia y el tiempo técnico
        necesario de respaldo y borrado, con facultad de sublicenciar únicamente a los proveedores
        de infraestructura que intervienen en la prestación, para alojar, reproducir técnicamente,
        adaptar formato y tamaño, comprimir y mostrar el Contenido con el único fin de prestar el
        Servicio y permitir que el Destinatario abra el regalo. Ningún otro uso está autorizado.
      </p>
      <p>
        <strong>13.3. Uso promocional.</strong> El Titular no utiliza el Contenido del Usuario en
        publicidad, redes sociales ni material comercial sin el consentimiento previo, expreso y
        específico del Usuario, otorgado por escrito o por un medio que deje constancia.
      </p>
      <p>
        <strong>13.4. Declaraciones y garantías del Usuario.</strong> Al cargar Contenido, el
        Usuario declara y garantiza que:
      </p>
      <ul>
        <li>
          es titular de los derechos sobre ese Contenido o cuenta con autorización suficiente para
          usarlo del modo en que lo usa;
        </li>
        <li>
          cuenta con el consentimiento de las personas que aparecen retratadas en las imágenes,
          conforme el artículo 53 del CCCN y el artículo 31 de la Ley 11.723;
        </li>
        <li>
          si aparecen personas menores de edad, cuenta con el consentimiento de quienes ejercen su
          responsabilidad parental o representación legal;
        </li>
        <li>
          no incorpora datos personales sensibles de terceros (salud, origen racial o étnico,
          opiniones políticas, convicciones religiosas o filosóficas, vida sexual) ni datos de
          terceros sin base legal para hacerlo;
        </li>
        <li>
          el Contenido no infringe derechos de propiedad intelectual, industrial, de imagen, al
          honor, a la intimidad ni ningún otro derecho de terceros.
        </li>
      </ul>
      <p>
        <strong>13.5. Contenido prohibido.</strong> Está prohibido cargar o difundir a través del
        Servicio contenido que: sea ilícito o promueva actividades ilícitas; sea pornográfico,
        sexualmente explícito o sexualice de cualquier modo a personas menores de edad; muestre
        violencia, crueldad o autolesiones; promueva el odio, la discriminación o la violencia por
        motivos de género, origen, religión, nacionalidad, orientación sexual, discapacidad o
        cualquier otra condición; constituya acoso, hostigamiento, amenaza, extorsión, difamación o
        exposición no consentida de datos personales de terceros; suplante la identidad de otra
        persona; contenga software malicioso, enlaces fraudulentos o técnicas de phishing;
        constituya publicidad no autorizada, spam o esquemas engañosos; vulnere derechos de autor o
        marcas; o se utilice para una finalidad comercial no autorizada por el Titular.
      </p>
      <p>
        <strong>13.6. Moderación.</strong> El Titular no revisa de forma preventiva y sistemática el
        Contenido del Usuario. Puede revisarlo cuando reciba una denuncia, un requerimiento de
        autoridad competente o detecte indicios razonables de infracción. Verificada una infracción
        a la cláusula 13.5, el Titular puede despublicar o eliminar la Ribbly, total o parcialmente,
        sin derecho a reembolso, notificando al Usuario al correo informado y dándole la posibilidad
        de explicar la situación cuando ello sea posible y no exista riesgo inminente ni obligación
        legal en contrario. En casos de gravedad manifiesta o de requerimiento judicial, la baja
        puede ser inmediata.
      </p>
      <p>
        <strong>13.7. Denuncias.</strong> Cualquier persona puede denunciar un contenido escribiendo
        a <HelpMail />, indicando el Link Único y el motivo. Los reclamos por derechos de propiedad
        intelectual deben identificar la obra, el derecho invocado y los datos de contacto del
        reclamante.
      </p>
      <p>
        <strong>13.8. Conservación de registros.</strong> El Titular puede conservar registros de la
        operación y del contenido dado de baja por el plazo necesario para cumplir obligaciones
        legales, atender reclamos y ejercer su defensa.
      </p>

      <h3>14. Música, juegos, vales y contenido de terceros</h3>
      <p>
        <strong>14.1. Música.</strong> El módulo «su canción» funciona mediante un enlace a
        plataformas de terceros, como Spotify o YouTube, que el Usuario elige. Ribbly no aloja, no
        copia, no descarga, no distribuye ni comercializa grabaciones musicales ni obras
        fonográficas. La reproducción se realiza en y desde la plataforma de origen, bajo sus
        propios términos y condiciones, y puede requerir una cuenta, mostrar publicidad, estar
        limitada por región o dejar de estar disponible si el titular del contenido la retira o la
        plataforma modifica su servicio. El Titular no garantiza la disponibilidad, la continuidad
        ni la calidad de reproducción, y no responde por su indisponibilidad.
      </p>
      <p>
        <strong>14.2. Marcas de terceros.</strong> Las marcas, logos y nombres comerciales de
        terceros que puedan aparecer pertenecen a sus respectivos titulares. Su mención o la
        existencia de un enlace no implica asociación, patrocinio, aval ni relación comercial con
        Ribbly, salvo que se informe expresamente lo contrario.
      </p>
      <p>
        <strong>14.3. Juegos y módulos interactivos.</strong> Los módulos de entretenimiento
        (trivia, tragamonedas, galletita de la fortuna, cuponera y similares) son animaciones
        interactivas de carácter exclusivamente recreativo que operan con el contenido que carga el
        propio Usuario. No involucran apuestas, dinero real, premios en efectivo ni resultados
        determinados por azar con contraprestación económica, y no constituyen juego de azar,
        sorteo, concurso ni promoción comercial. En particular, el módulo «tragamonedas» es una
        animación cuyos resultados posibles son los mensajes que el Usuario definió previamente.
      </p>
      <p>
        <strong>14.4. Vales y cuponera.</strong> Los vales o cupones que el Usuario redacta dentro
        de su Ribbly son promesas personales entre el Usuario y el Destinatario. No son títulos de
        valor, órdenes de pago, vouchers canjeables, tarjetas de regalo ni instrumentos con valor
        económico emitidos o respaldados por el Titular. El Titular no es parte de esa promesa, no
        la garantiza, no la administra y no interviene en los conflictos que pudieran derivar de su
        incumplimiento.
      </p>
      <p>
        <strong>14.5. Regalos de terceros incorporados por el Usuario.</strong> Si el Usuario
        incorpora a su Ribbly códigos de tarjetas de regalo, entradas, vouchers u otros beneficios
        emitidos por terceros, lo hace bajo su exclusiva responsabilidad. El Titular no los emite,
        no los vende, no los valida, no verifica su vigencia y no responde por su canje, su validez
        ni su utilización.
      </p>
      <p>
        <strong>14.6. Enlaces externos.</strong> El Servicio puede incluir enlaces a sitios de
        terceros cuyo contenido, disponibilidad y políticas el Titular no controla ni asume como
        propios.
      </p>

      <h3>15. Propiedad intelectual y uso permitido de la plataforma</h3>
      <p>
        <strong>15.1. Titularidad.</strong> Los nombres «Ribbly» y «Boxie», sus logotipos, el diseño
        del Sitio y del producto, el código fuente, las plantillas, las ilustraciones, las
        animaciones, los textos, la estructura de los módulos y los nombres de las Temáticas son
        propiedad del Titular o se utilizan con autorización, y están protegidos por la Ley 11.723
        de Propiedad Intelectual, la Ley 22.362 de Marcas y demás normas aplicables.
      </p>
      <p>
        <strong>15.2. Licencia al Usuario.</strong> El Titular otorga al Usuario una licencia
        personal, limitada, revocable, no exclusiva y no transferible para usar el Sitio y su Ribbly
        con fines personales y no comerciales, y para compartir el Link Único con el Destinatario.
        No se transfiere ningún otro derecho.
      </p>
      <p>
        <strong>15.3. Usos prohibidos.</strong> Queda prohibido, sin autorización escrita del
        Titular: reproducir, copiar o adaptar total o parcialmente el diseño, los textos, las
        ilustraciones o el código del Servicio; descompilar o aplicar ingeniería inversa; extraer
        datos de forma automatizada (scraping), usar bots, crawlers o scripts; incorporar el Sitio o
        una Ribbly en otro sitio mediante framing o técnicas similares; revender, sublicenciar,
        alquilar o comercializar el Servicio; utilizar el Servicio o su contenido para desarrollar
        un producto igual, similar o competidor; usar las marcas del Titular como nombre de dominio,
        nombre de usuario o signo distintivo; eliminar u ocultar avisos de autoría o de titularidad;
        o eludir medidas técnicas de protección o de seguridad.
      </p>
      <p>
        <strong>15.4. Sugerencias.</strong> Si el Usuario envía voluntariamente ideas, comentarios o
        sugerencias sobre el producto, el Titular puede utilizarlas libremente, sin obligación de
        confidencialidad ni de compensación, salvo acuerdo escrito en contrario.
      </p>
      <p>
        <strong>15.5. Marcas y aliados comerciales.</strong> El programa «Ribbly para marcas» y
        cualquier uso comercial, publicitario, de co-branding o de reventa del Servicio requieren un
        acuerdo escrito previo y específico con el Titular. Esas relaciones son entre empresas, no
        constituyen relaciones de consumo y se rigen por dicho acuerdo; en lo no previsto, se
        aplican estos Términos de manera supletoria.
      </p>

      <h3>16. Disponibilidad, seguridad del link y uso del Sitio</h3>
      <p>
        <strong>16.1. Disponibilidad.</strong> El Titular procura mantener el Servicio disponible de
        forma continua, pero no garantiza un funcionamiento ininterrumpido ni libre de errores.
        Pueden realizarse tareas de mantenimiento programado y, ante incidentes, de mantenimiento de
        emergencia.
      </p>
      <p>
        <strong>16.2. Discontinuación del Servicio.</strong> Si el Titular decidiera discontinuar el
        Servicio, lo informará con antelación razonable al correo electrónico de los Usuarios con
        regalos activos, y respetará la Vigencia de las Ribbly ya bloqueadas o, de no ser posible,
        reintegrará el importe proporcional correspondiente al período no prestado.
      </p>
      <p>
        <strong>16.3. Naturaleza del Link Único.</strong> El Link Único es una dirección larga,
        irrepetible e impredecible, que no se publica ni se indexa en buscadores. No es una
        contraseña: cualquier persona que tenga el link puede abrir la Ribbly. El Usuario decide a
        quién se lo envía y asume que el Destinatario puede reenviarlo. Si el Plan contratado
        incluye clave de acceso, el Usuario es responsable de definirla y de comunicársela
        únicamente al Destinatario.
      </p>
      <p>
        <strong>16.4. Link de edición.</strong> El link personal de edición funciona como credencial
        de acceso. El Usuario debe mantenerlo en reserva y no compartirlo. Cualquier persona que lo
        tenga puede editar o bloquear la Ribbly. Su recuperación se realiza desde el Centro de Ayuda
        o escribiendo a <HelpMail />, previa verificación razonable de identidad.
      </p>
      <p>
        <strong>16.5. Seguridad.</strong> El Titular aplica medidas técnicas y organizativas
        razonables para proteger la información y el Contenido, incluyendo el cifrado de las
        comunicaciones y el almacenamiento de las fotos en repositorios no públicos accesibles solo
        a través del Link Único. Ningún sistema es absolutamente inviolable: el Titular no garantiza
        la imposibilidad de accesos no autorizados producto de hechos de terceros ajenos a su
        control.
      </p>
      <p>
        <strong>16.6. Uso aceptable del Sitio.</strong> El Usuario se obliga a no realizar acciones
        que afecten el funcionamiento o la seguridad del Servicio, incluyendo: intentar acceder a
        Ribbly de otras personas o a áreas restringidas; probar, vulnerar o eludir medidas de
        seguridad; generar carga artificial, ataques de denegación de servicio o pruebas de
        intrusión no autorizadas; automatizar compras o registros; o introducir código malicioso. El
        incumplimiento habilita la suspensión inmediata del acceso y las acciones legales que
        correspondan.
      </p>

      <h3>17. Responsabilidad e indemnidad</h3>
      <p>
        <strong>17.1. Responsabilidad del Titular.</strong> El Titular responde por el
        incumplimiento del Servicio en los términos de la Ley 24.240 y del CCCN. Ninguna disposición
        de estos Términos limita, excluye ni desplaza los derechos irrenunciables del consumidor, en
        particular los previstos en los artículos 10 bis, 37, 40 y 52 bis de la Ley 24.240, ni la
        responsabilidad por dolo o culpa grave.
      </p>
      <p>
        <strong>17.2. Hechos ajenos al Titular.</strong> El Titular no responde, en la medida en que
        no le sean imputables, por: el Contenido del Usuario y sus consecuencias; el uso que el
        Destinatario haga del regalo o del Link Único; fallas de la conexión a internet, del
        dispositivo, del navegador o del servicio de correo del Usuario o del Destinatario,
        incluidos los filtros de correo no deseado; la indisponibilidad o el cambio de condiciones
        de plataformas de terceros (Mercado Pago, Spotify, YouTube, proveedores de mensajería, de
        correo o de infraestructura); el caso fortuito y la fuerza mayor en los términos del
        artículo 1730 del CCCN, incluidos cortes de energía, incidentes de seguridad informática de
        terceros y hechos de autoridad; la pérdida de acceso al Contenido una vez vencida la
        Vigencia conforme la cláusula 10; y las expectativas del Usuario sobre la reacción emocional
        del Destinatario.
      </p>
      <p>
        <strong>17.3. Límite cuantitativo.</strong> En la máxima medida permitida por la ley, y sin
        afectar los supuestos indisponibles de la cláusula 17.1, la responsabilidad total del
        Titular frente al Usuario por cada compra no excede el importe efectivamente abonado por esa
        compra. Esta limitación no se aplica a los daños a la persona, ni cuando la ley imperativa
        impida limitarla.
      </p>
      <p>
        <strong>17.4. Indemnidad.</strong> En la medida en que resulte legalmente admisible, el
        Usuario mantendrá indemne al Titular frente a reclamos de terceros originados en el
        Contenido del Usuario, en la falsedad de las declaraciones de la cláusula 13.4 o en el
        incumplimiento de estos Términos, incluyendo los gastos razonables de defensa. El Titular
        notificará al Usuario todo reclamo de ese tipo y le permitirá participar en su defensa.
      </p>

      <h3>18. Datos personales y comunicaciones electrónicas</h3>
      <p>
        <strong>18.1. Marco legal.</strong> El tratamiento de datos personales se rige por la Ley
        25.326 de Protección de los Datos Personales y su Decreto 1558/2001, y se detalla en la{' '}
        <Link href="/legales/privacidad">Política de Privacidad</Link> del Sitio, que forma parte
        integrante de estos Términos. El responsable del tratamiento es el Titular identificado en
        la cláusula 1.
      </p>
      <p>
        <strong>18.2. Datos tratados.</strong> Se tratan los datos necesarios para prestar el
        Servicio: nombre, correo electrónico, teléfono de WhatsApp si el Usuario lo informa, el
        Contenido que el Usuario carga voluntariamente y datos técnicos de uso. Los datos de pago
        los trata Mercado Pago como responsable independiente, conforme la cláusula 7.2.
      </p>
      <p>
        <strong>18.3. Derechos del titular de los datos.</strong> El Usuario puede ejercer en
        cualquier momento sus derechos de acceso, rectificación, actualización y supresión
        escribiendo a <HelpMail />. El ejercicio del derecho de acceso es gratuito a intervalos no
        inferiores a seis meses, salvo que se acredite un interés legítimo (artículo 14, inciso 3,
        de la Ley 25.326).
      </p>
      <p>
        <strong>18.4. Autoridad de control.</strong> La Agencia de Acceso a la Información Pública,
        en su carácter de órgano de control de la Ley 25.326, tiene atribuida la competencia para
        atender las denuncias y reclamos que se interpongan con relación al incumplimiento de las
        normas sobre protección de datos personales.
      </p>
      <p>
        <strong>18.5. Retiro de bases de datos.</strong> El titular de los datos podrá en cualquier
        momento solicitar el retiro o bloqueo de su nombre de los bancos de datos a los que se
        refiere esta cláusula.
      </p>
      <p>
        <strong>18.6. Comunicaciones.</strong> El correo electrónico informado por el Usuario es un
        medio válido y suficiente de comunicación y notificación para todo lo relativo al Servicio.
        El Usuario se obliga a mantenerlo vigente y accesible, y a revisar las carpetas de correo no
        deseado. Las comunicaciones transaccionales (acceso, confirmación de compra, factura, avisos
        de vencimiento) son parte del Servicio y no pueden desactivarse mientras el contrato esté en
        curso. Las comunicaciones comerciales son opcionales y pueden darse de baja en cualquier
        momento, sin costo, desde el enlace incluido en cada envío o escribiendo a <HelpMail />.
      </p>
      <p>
        <strong>18.7. Menores.</strong> El Servicio no está dirigido a personas menores de 18 años y
        el Titular no recolecta deliberadamente sus datos. Si el Usuario incorpora imágenes o datos
        de personas menores de edad en su Contenido, lo hace bajo su responsabilidad y con el
        consentimiento exigido por la cláusula 13.4.
      </p>

      <h3>19. Atención al cliente, reclamos y resolución de conflictos</h3>
      <p>
        <strong>19.1. Canales y horario.</strong> La atención al cliente se brinda por el chat del
        Sitio, por WhatsApp y por correo electrónico a <HelpMail />. El horario de atención para
        consultas y reclamos es {supportHours}, conforme el artículo 6 de la Disposición 954/2025.
        El área responsable de la atención es Atención al Cliente de Ribbly.
      </p>
      <p>
        <strong>19.2. Procedimiento interno de reclamo.</strong> Todo reclamo puede presentarse por
        cualquiera de los canales indicados. Acusamos recibo y respondemos dentro de los 5 días
        hábiles, informando la decisión adoptada y sus fundamentos. Para agilizar la gestión
        conviene indicar el correo electrónico de la compra, la fecha y, si se tiene, el número de
        operación de Mercado Pago.
      </p>
      <p>
        <strong>19.3. Vías administrativas.</strong> El Usuario puede presentar su reclamo, sin
        necesidad de abogado y de forma gratuita, ante:
      </p>
      <ul>
        <li>
          la Ventanilla Única Federal de Defensa del Consumidor, desde{' '}
          <Ext href="https://www.argentina.gob.ar/servicio/iniciar-un-reclamo-ante-defensa-del-consumidor" />
          , que deriva el caso al organismo competente según la jurisdicción del consumidor;
        </li>
        <li>el organismo de defensa del consumidor de su provincia o municipio;</li>
        <li>
          el Servicio de Conciliación Previa en las Relaciones de Consumo, en los casos y con los
          alcances de la Ley 26.993.
        </li>
      </ul>
      <p>
        Consultas generales: página oficial{' '}
        <Ext href="https://www.argentina.gob.ar/defensadelconsumidor" /> y Servicio de Asistencia al
        Consumidor, teléfono <a href="tel:+541139101010">(54 11) 3910-1010</a>.
      </p>
      <p>
        <strong>19.4. Domicilio electrónico ante reclamos.</strong> El Titular constituye como
        domicilio electrónico, a los efectos de recibir notificaciones de consumidores y de
        autoridades, la dirección <HelpMail />.
      </p>
      <p>
        <strong>19.5. Acceso a la normativa.</strong> El texto actualizado de la Ley 24.240 de
        Defensa del Consumidor puede consultarse en{' '}
        <Ext href="https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/638/texact.htm" />
        .
      </p>
      <p>
        <strong>19.6. Vía judicial.</strong> Nada de lo previsto en esta cláusula limita el derecho
        del Usuario a acudir directamente a la vía judicial ni constituye una instancia obligatoria
        previa, salvo cuando la ley lo disponga.
      </p>

      <h3>20. Disposiciones generales, ley aplicable y jurisdicción</h3>
      <p>
        <strong>20.1. Modificaciones.</strong> El Titular puede actualizar estos Términos para
        reflejar cambios en el Servicio o en la normativa. La versión vigente se publica en el Sitio
        con su fecha de última actualización. Los cambios rigen hacia el futuro: a cada compra se le
        aplica la versión que el Usuario aceptó al momento de contratar, y las modificaciones
        posteriores no afectan los derechos adquiridos ni las Ribbly con Vigencia en curso.
      </p>
      <p>
        <strong>20.2. Cláusulas abusivas.</strong> Ninguna cláusula de estos Términos debe
        interpretarse como una renuncia del consumidor a derechos que la ley le reconoce. Se tienen
        por no convenidas las cláusulas que desnaturalicen las obligaciones, limiten la
        responsabilidad por daños, importen renuncia o restricción de los derechos del consumidor o
        amplíen los derechos del proveedor, conforme el artículo 37 de la Ley 24.240 y los artículos
        988 y 1117 a 1122 del CCCN.
      </p>
      <p>
        <strong>20.3. Interpretación.</strong> En caso de duda sobre el alcance de una obligación,
        se está a la interpretación más favorable al consumidor (artículos 3 de la Ley 24.240 y 1094
        y 1095 del CCCN). Los títulos de las cláusulas son meramente referenciales.
      </p>
      <p>
        <strong>20.4. Nulidad parcial.</strong> Si una cláusula fuera declarada nula, inválida o
        inaplicable, las demás conservan plena vigencia y la cláusula afectada se interpreta del
        modo que mejor preserve su finalidad dentro de los límites legales.
      </p>
      <p>
        <strong>20.5. Cesión.</strong> El Usuario no puede ceder ni transferir su posición
        contractual sin autorización del Titular. El Titular puede ceder el contrato en el marco de
        una reorganización, fusión o transferencia de su actividad, sin afectar los derechos del
        consumidor ni las condiciones contratadas.
      </p>
      <p>
        <strong>20.6. No renuncia.</strong> La tolerancia o la falta de ejercicio de un derecho por
        parte del Titular no implica su renuncia.
      </p>
      <p>
        <strong>20.7. Acuerdo completo.</strong> Estos Términos, junto con la Política de
        Privacidad, la Política de Pagos y Reembolsos, la Política de Propiedad Intelectual y la
        información exhibida en el checkout, integran el acuerdo entre las partes respecto del
        Servicio.
      </p>
      <p>
        <strong>20.8. Supervivencia.</strong> Las cláusulas 13 (contenido), 15 (propiedad
        intelectual), 17 (responsabilidad e indemnidad) y 20 (disposiciones generales) subsisten
        luego de la finalización de la Vigencia.
      </p>
      <p>
        <strong>20.9. Idioma.</strong> El idioma del contrato y de la atención al cliente es el
        español.
      </p>
      <p>
        <strong>20.10. Ley aplicable.</strong> Este contrato se rige por las leyes de la República
        Argentina.
      </p>
      <p>
        <strong>20.11. Jurisdicción.</strong> Conforme el artículo 1109 del CCCN, en los contratos
        celebrados a distancia y con utilización de medios electrónicos se considera lugar de
        cumplimiento aquel en el que el consumidor recibió o debió recibir la prestación, y ese
        lugar fija la jurisdicción aplicable a los conflictos derivados del contrato. Las partes
        dejan expresa constancia de que no se pacta prórroga de jurisdicción alguna y que toda
        cláusula en ese sentido se tiene por no escrita. Para las relaciones que no sean de consumo
        (cláusula 15.5), serán competentes los tribunales ordinarios de la Provincia de Buenos
        Aires, salvo acuerdo escrito en contrario.
      </p>
      <p>
        <strong>20.12. Usuarios con residencia en el exterior.</strong> Se aplica lo previsto en la
        cláusula 8.6.
      </p>
      <p>
        <strong>20.13. Contacto.</strong> Para cualquier consulta sobre estos Términos: <HelpMail />
        .
      </p>
    </>
  ),
}

const privacy: LegalDoc = {
  slug: 'privacidad',
  title: 'Política de Privacidad',
  summary: 'Cómo cuidamos tus datos y fotos (Ley 25.326).',
  icon: 'candado',
  updated: '2026-09-22',
  body: (
    <>
      <h3>1. Responsable de los Datos</h3>
      <p>
        Tus datos personales son tratados por <strong>{companyName}</strong> (&quot;Ribbly&quot;) en
        cumplimiento de la Ley N° 25.326 de Protección de Datos Personales.
      </p>

      <h3>2. Qué datos recolectamos</h3>
      <p>
        Recolectamos únicamente los datos necesarios para brindar el servicio: nombre, correo
        electrónico, teléfono y el contenido multimedia que subís voluntariamente para crear tu
        regalo. Los pagos los procesa Mercado Pago: Ribbly no recibe ni almacena datos de tarjetas.
      </p>

      <h3>3. Uso de la Información</h3>
      <p>Tus datos se utilizan exclusivamente para:</p>
      <ul>
        <li>Procesar tu pedido y enviarte el acceso de edición.</li>
        <li>Alojar tu regalo para que pueda ser visto por el destinatario.</li>
        <li>Enviarte notificaciones relacionadas con el estado de tu servicio.</li>
      </ul>
      <p>
        <strong>
          Ribbly no vende ni comparte tus datos con terceros para fines publicitarios.
        </strong>
      </p>

      <h3>4. Privacidad de las Fotos</h3>
      <p>
        Entendemos que el contenido de un regalo es íntimo. Las fotos se guardan en almacenamiento
        privado y solo se muestran a través del link único del regalo, que no se puede adivinar.
        Ribbly no utiliza tus fotos personales para publicidad sin tu consentimiento expreso.
      </p>

      <h3>5. Tus Derechos</h3>
      <p>
        Tenés derecho a acceder, rectificar o suprimir tus datos personales. Para ejercer estos
        derechos, enviá un correo a <a href={`mailto:${site.emails.hello}`}>{site.emails.hello}</a>.
      </p>
    </>
  ),
}

const payments: LegalDoc = {
  slug: 'pagos',
  title: 'Pagos y Reembolsos',
  summary: 'Política de Mercado Pago y derecho de arrepentimiento.',
  icon: 'pago',
  updated: '2026-09-22',
  body: (
    <>
      <h3>1. Medios de Pago</h3>
      <p>
        Los pagos son procesados de forma segura a través de <strong>Mercado Pago</strong>.
        Aceptamos tarjetas de crédito, débito y dinero en cuenta de Mercado Pago. Ribbly no almacena
        datos de tarjetas de crédito.
      </p>

      <h3>2. Facturación</h3>
      <p>
        Se emitirá una factura electrónica tipo &quot;C&quot; (Consumidor Final) por cada compra,
        que será enviada al correo electrónico registrado.
      </p>

      <h3>3. Política de Reembolsos</h3>
      <p>
        Debido a la naturaleza personalizada del producto (ver Términos y Condiciones), solo se
        realizarán reembolsos en los siguientes casos:
      </p>
      <ul>
        <li>
          Fallas técnicas imputables a Ribbly que impidan el uso del servicio y no puedan ser
          resueltas en 48 horas.
        </li>
        <li>Compras duplicadas por error del sistema.</li>
      </ul>
      <p>
        No se realizan reembolsos por &quot;arrepentimiento&quot; una vez que se ha comenzado a
        utilizar el editor o se ha enviado el regalo, amparados en el Art. 1116 del CCCN.
      </p>
    </>
  ),
}

const ip: LegalDoc = {
  slug: 'propiedad-intelectual',
  title: 'Propiedad Intelectual',
  summary: 'Sobre la marca Ribbly y el uso de contenidos.',
  icon: 'idea',
  updated: '2026-09-22',
  body: (
    <>
      <h3>1. Marca Registrada</h3>
      <p>
        El nombre &quot;Ribbly&quot;, su logotipo y diseño del sitio web son propiedad intelectual
        de <strong>{companyName}</strong>. Queda prohibida su reproducción total o parcial sin
        autorización.
      </p>

      <h3>2. Contenido de Terceros</h3>
      <p>
        El usuario garantiza que posee los derechos sobre las imágenes y textos que sube a la
        plataforma. Ribbly actúa como mero intermediario de alojamiento y no se hace responsable por
        infracciones de derechos de autor cometidas por los usuarios al subir contenido protegido.
      </p>
    </>
  ),
}

export const legalDocs = [terms, privacy, payments, ip]

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return legalDocs.find((d) => d.slug === slug)
}
