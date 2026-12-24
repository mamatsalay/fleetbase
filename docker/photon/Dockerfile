# Address search (https://github.com/komoot/photon) on our own server.
FROM eclipse-temurin:21-jre

RUN apt-get update && apt-get install -y --no-install-recommends zstd && rm -rf /var/lib/apt/lists/*

# Docker downloads it (ADD), and the checksum fails the build if it is not the expected release.
ADD https://github.com/komoot/photon/releases/download/1.3.0/photon-1.3.0.jar /photon/photon.jar
RUN echo "a89707c0045e4807b2a1180e132e68e108d998709f48b6c94b98a6e281f571a5  /photon/photon.jar" | sha256sum -c - && chmod 0644 /photon/photon.jar

COPY docker/photon/start.sh /photon/start.sh
RUN chmod 0755 /photon/start.sh && useradd --system photon && mkdir /photon/data && chown photon /photon/data

USER photon
WORKDIR /photon/data
VOLUME /photon/data
EXPOSE 2322
CMD ["/photon/start.sh"]
