<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/catalogo">
  <div class="grid"><xsl:apply-templates select="personaje"/></div>
</xsl:template>
<xsl:template match="personaje">
  <xsl:variable name="cls"><xsl:choose>
    <xsl:when test="@tipo='aliado'">b</xsl:when>
    <xsl:when test="@tipo='villano'">r</xsl:when>
  </xsl:choose></xsl:variable>
  <div class="c {$cls}" data-tipo="{@tipo}" data-nombre="{nombre}">
    <div class="kj v" aria-hidden="true"><xsl:value-of select="kanji"/></div>
    <span class="tag"><xsl:value-of select="rol"/></span>
    <h3><xsl:value-of select="nombre"/></h3>
    <p><xsl:value-of select="historia"/></p>
    <button class="del" type="button" data-id="{@id}">Eliminar</button>
  </div>
</xsl:template>
</xsl:stylesheet>
