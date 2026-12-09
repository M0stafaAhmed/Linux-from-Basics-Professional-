#include <stdio.h>
#include <string.h>
int main(int argc, char **argv) {
    if (argc != 2 || strcmp(argv[1], "emit") != 0) {
        puts("no marker requested"); return 0;
    }
    FILE *f=fopen("marker.txt","wx");
    if (!f) { perror("marker"); return 1; }
    if (fputs("LINUXLAB_SPECIMEN_52\n",f)<0) { fclose(f); return 1; }
    if (fclose(f)!=0) return 1;
    puts("marker created"); return 0;
}
